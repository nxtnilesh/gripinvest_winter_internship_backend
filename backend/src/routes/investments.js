import express from 'express';
import { PrismaClient } from '@prisma/client';
import { validate, investmentCreateSchema, investmentUpdateSchema } from '../utils/validation.js';
import { authenticateToken } from '../middleware/auth.js';
import { AIService } from '../utils/aiService.js';
import { emailService } from '../utils/emailService.js';
import { logger } from '../utils/logger.js';

const router = express.Router();
const prisma = new PrismaClient();

// Get user's investments
router.get('/my-investments', authenticateToken, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = {
      userId: req.user.id
    };

    if (status) {
      where.status = status.toUpperCase();
    }

    const [investments, total] = await Promise.all([
      prisma.investment.findMany({
        where,
        skip,
        take,
        include: {
          product: {
            select: {
              id: true,
              name: true,
              investmentType: true,
              annualYield: true,
              riskLevel: true,
              tenureMonths: true
            }
          }
        },
        orderBy: {
          investedAt: 'desc'
        }
      }),
      prisma.investment.count({ where })
    ]);

    // Calculate portfolio summary
    const portfolioSummary = await prisma.investment.aggregate({
      where: { userId: req.user.id },
      _sum: {
        amount: true,
        expectedReturn: true
      },
      _count: true
    });

    res.json({
      success: true,
      data: {
        investments,
        portfolioSummary: {
          totalInvested: portfolioSummary._sum.amount || 0,
          totalExpectedReturn: portfolioSummary._sum.expectedReturn || 0,
          totalInvestments: portfolioSummary._count
        },
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get investments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch investments'
    });
  }
});

// Get single investment
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const investment = await prisma.investment.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            investmentType: true,
            annualYield: true,
            riskLevel: true,
            tenureMonths: true,
            description: true
          }
        }
      }
    });

    if (!investment) {
      return res.status(404).json({
        success: false,
        message: 'Investment not found'
      });
    }

    res.json({
      success: true,
      data: { investment }
    });
  } catch (error) {
    logger.error('Get investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch investment'
    });
  }
});

// Create new investment
router.post('/', authenticateToken, validate(investmentCreateSchema), async (req, res) => {
  try {
    const { productId, amount } = req.body;

    // Check if product exists and is available
    const product = await prisma.investmentProduct.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Validate investment amount
    if (amount < product.minInvestment) {
      return res.status(400).json({
        success: false,
        message: `Minimum investment amount is ₹${product.minInvestment}`
      });
    }

    if (product.maxInvestment && amount > product.maxInvestment) {
      return res.status(400).json({
        success: false,
        message: `Maximum investment amount is ₹${product.maxInvestment}`
      });
    }

    // Calculate expected return and maturity date
    const expectedReturn = (amount * product.annualYield / 100 * product.tenureMonths / 12);
    const maturityDate = new Date();
    maturityDate.setMonth(maturityDate.getMonth() + product.tenureMonths);

    // Create investment
    const investment = await prisma.investment.create({
      data: {
        userId: req.user.id,
        productId,
        amount,
        expectedReturn,
        maturityDate
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            investmentType: true,
            annualYield: true,
            riskLevel: true,
            tenureMonths: true
          }
        }
      }
    });

    // Send investment confirmation email (async)
    emailService.sendInvestmentConfirmation(req.user.email, {
      productName: product.name,
      amount: amount,
      expectedReturn: product.annualYield,
      maturityDate: maturityDate.toDateString()
    }).catch(err => logger.error('Failed to send investment confirmation email:', err));

    logger.info(`New investment created: ${investment.id} by user: ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Investment created successfully',
      data: { investment }
    });
  } catch (error) {
    logger.error('Create investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create investment'
    });
  }
});

// Update investment status (user can only cancel)
router.patch('/:id', authenticateToken, validate(investmentUpdateSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Check if investment exists and belongs to user
    const existingInvestment = await prisma.investment.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!existingInvestment) {
      return res.status(404).json({
        success: false,
        message: 'Investment not found'
      });
    }

    // Only allow cancellation for active investments
    if (status === 'CANCELLED' && existingInvestment.status !== 'ACTIVE') {
      return res.status(400).json({
        success: false,
        message: 'Only active investments can be cancelled'
      });
    }

    // Users can only cancel their investments, not change to other statuses
    if (status !== 'CANCELLED') {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your investments'
      });
    }

    const investment = await prisma.investment.update({
      where: { id },
      data: { status: status.toUpperCase() },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            investmentType: true,
            annualYield: true,
            riskLevel: true,
            tenureMonths: true
          }
        }
      }
    });

    logger.info(`Investment ${status.toLowerCase()}: ${investment.id} by user: ${req.user.email}`);

    res.json({
      success: true,
      message: `Investment ${status.toLowerCase()} successfully`,
      data: { investment }
    });
  } catch (error) {
    logger.error('Update investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update investment'
    });
  }
});

// Get portfolio insights with AI
router.get('/portfolio/insights', authenticateToken, async (req, res) => {
  try {
    const investments = await prisma.investment.findMany({
      where: { userId: req.user.id },
      include: {
        product: {
          select: {
            name: true,
            investmentType: true,
            riskLevel: true,
            annualYield: true
          }
        }
      }
    });

    // Calculate portfolio metrics
    const totalInvested = investments.reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
    const totalExpectedReturn = investments.reduce((sum, inv) => sum + parseFloat(inv.expectedReturn || 0), 0);
    
    const riskDistribution = investments.reduce((acc, inv) => {
      acc[inv.product.riskLevel] = (acc[inv.product.riskLevel] || 0) + parseFloat(inv.amount);
      return acc;
    }, {});

    const typeDistribution = investments.reduce((acc, inv) => {
      acc[inv.product.investmentType] = (acc[inv.product.investmentType] || 0) + parseFloat(inv.amount);
      return acc;
    }, {});

    // Generate AI insights
    const aiInsights = await AIService.generatePortfolioInsights(investments);

    res.json({
      success: true,
      data: {
        portfolioMetrics: {
          totalInvested,
          totalExpectedReturn,
          totalInvestments: investments.length,
          averageReturn: totalInvested > 0 ? (totalExpectedReturn / totalInvested) * 100 : 0
        },
        riskDistribution,
        typeDistribution,
        aiInsights
      }
    });
  } catch (error) {
    logger.error('Get portfolio insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch portfolio insights'
    });
  }
});

// Get investment performance over time
router.get('/portfolio/performance', authenticateToken, async (req, res) => {
  try {
    const { period = '6' } = req.query; // months
    const monthsAgo = new Date();
    monthsAgo.setMonth(monthsAgo.getMonth() - parseInt(period));

    const investments = await prisma.investment.findMany({
      where: {
        userId: req.user.id,
        investedAt: {
          gte: monthsAgo
        }
      },
      include: {
        product: {
          select: {
            name: true,
            annualYield: true
          }
        }
      },
      orderBy: {
        investedAt: 'asc'
      }
    });

    // Group by month and calculate cumulative returns
    const monthlyData = {};
    let cumulativeAmount = 0;
    let cumulativeReturn = 0;

    investments.forEach(investment => {
      const month = investment.investedAt.toISOString().substring(0, 7); // YYYY-MM
      
      if (!monthlyData[month]) {
        monthlyData[month] = {
          month,
          invested: 0,
          expectedReturn: 0,
          cumulativeInvested: 0,
          cumulativeReturn: 0
        };
      }

      monthlyData[month].invested += parseFloat(investment.amount);
      monthlyData[month].expectedReturn += parseFloat(investment.expectedReturn || 0);
    });

    // Calculate cumulative values
    const performanceData = Object.values(monthlyData).map(data => {
      cumulativeAmount += data.invested;
      cumulativeReturn += data.expectedReturn;
      
      return {
        ...data,
        cumulativeInvested: cumulativeAmount,
        cumulativeReturn: cumulativeReturn,
        returnPercentage: cumulativeAmount > 0 ? (cumulativeReturn / cumulativeAmount) * 100 : 0
      };
    });

    res.json({
      success: true,
      data: {
        performanceData,
        period: `${period} months`
      }
    });
  } catch (error) {
    logger.error('Get portfolio performance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch portfolio performance'
    });
  }
});

// Get all investments (admin only)
router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (!req.user.email.includes('admin')) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const { status, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = {};
    if (status) {
      where.status = status.toUpperCase();
    }

    const [investments, total] = await Promise.all([
      prisma.investment.findMany({
        where,
        skip,
        take,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          product: {
            select: {
              id: true,
              name: true,
              investmentType: true,
              annualYield: true,
              riskLevel: true
            }
          }
        },
        orderBy: {
          investedAt: 'desc'
        }
      }),
      prisma.investment.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        investments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get all investments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch investments'
    });
  }
});

export default router;
