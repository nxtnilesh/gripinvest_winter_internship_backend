import express from 'express';
import { PrismaClient } from '@prisma/client';
import { validate, productCreateSchema, productUpdateSchema } from '../utils/validation.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { AIService } from '../utils/aiService.js';
import { logger } from '../utils/logger.js';

const router = express.Router();
const prisma = new PrismaClient();

// Get all products (public)
router.get('/', async (req, res) => {
  try {
    const { 
      type, 
      riskLevel, 
      minYield, 
      maxYield, 
      minTenure, 
      maxTenure,
      page = 1, 
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build where clause
    const where = {};
    
    if (type) {
      where.investmentType = type.toUpperCase();
    }
    
    if (riskLevel) {
      where.riskLevel = riskLevel.toUpperCase();
    }
    
    if (minYield || maxYield) {
      where.annualYield = {};
      if (minYield) where.annualYield.gte = parseFloat(minYield);
      if (maxYield) where.annualYield.lte = parseFloat(maxYield);
    }
    
    if (minTenure || maxTenure) {
      where.tenureMonths = {};
      if (minTenure) where.tenureMonths.gte = parseInt(minTenure);
      if (maxTenure) where.tenureMonths.lte = parseInt(maxTenure);
    }

    // Build orderBy clause
    const orderBy = {};
    orderBy[sortBy] = sortOrder;

    const [products, total] = await Promise.all([
      prisma.investmentProduct.findMany({
        where,
        skip,
        take,
        orderBy,
        select: {
          id: true,
          name: true,
          investmentType: true,
          tenureMonths: true,
          annualYield: true,
          riskLevel: true,
          minInvestment: true,
          maxInvestment: true,
          description: true,
          createdAt: true
        }
      }),
      prisma.investmentProduct.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products'
    });
  }
});

// Get single product (public)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const product = await prisma.investmentProduct.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        investmentType: true,
        tenureMonths: true,
        annualYield: true,
        riskLevel: true,
        minInvestment: true,
        maxInvestment: true,
        description: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      data: { product }
    });
  } catch (error) {
    logger.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product'
    });
  }
});

// Create product (admin only)
router.post('/', authenticateToken, requireAdmin, validate(productCreateSchema), async (req, res) => {
  try {
    const productData = req.body;

    // Generate AI description if not provided
    if (!productData.description) {
      productData.description = await AIService.generateProductDescription(productData);
    }

    const product = await prisma.investmentProduct.create({
      data: {
        ...productData,
        investmentType: productData.investmentType.toUpperCase(),
        riskLevel: productData.riskLevel.toUpperCase()
      },
      select: {
        id: true,
        name: true,
        investmentType: true,
        tenureMonths: true,
        annualYield: true,
        riskLevel: true,
        minInvestment: true,
        maxInvestment: true,
        description: true,
        createdAt: true
      }
    });

    logger.info(`Product created: ${product.name} by admin: ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product }
    });
  } catch (error) {
    logger.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create product'
    });
  }
});

// Update product (admin only)
router.put('/:id', authenticateToken, requireAdmin, validate(productUpdateSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if product exists
    const existingProduct = await prisma.investmentProduct.findUnique({
      where: { id }
    });

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Generate AI description if updating and description is not provided
    if (updateData.description === undefined && !existingProduct.description) {
      const productData = { ...existingProduct, ...updateData };
      updateData.description = await AIService.generateProductDescription(productData);
    }

    // Convert enum values to uppercase
    if (updateData.investmentType) {
      updateData.investmentType = updateData.investmentType.toUpperCase();
    }
    if (updateData.riskLevel) {
      updateData.riskLevel = updateData.riskLevel.toUpperCase();
    }

    const product = await prisma.investmentProduct.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        investmentType: true,
        tenureMonths: true,
        annualYield: true,
        riskLevel: true,
        minInvestment: true,
        maxInvestment: true,
        description: true,
        updatedAt: true
      }
    });

    logger.info(`Product updated: ${product.name} by admin: ${req.user.email}`);

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: { product }
    });
  } catch (error) {
    logger.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update product'
    });
  }
});

// Delete product (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if product exists
    const existingProduct = await prisma.investmentProduct.findUnique({
      where: { id }
    });

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if product has active investments
    const activeInvestments = await prisma.investment.count({
      where: {
        productId: id,
        status: 'ACTIVE'
      }
    });

    if (activeInvestments > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete product with active investments'
      });
    }

    await prisma.investmentProduct.delete({
      where: { id }
    });

    logger.info(`Product deleted: ${existingProduct.name} by admin: ${req.user.email}`);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    logger.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete product'
    });
  }
});

// Get product recommendations based on user risk appetite
router.get('/recommendations/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Verify user exists and get risk appetite
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { riskAppetite: true }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get products matching user's risk appetite
    const products = await prisma.investmentProduct.findMany({
      where: {
        riskLevel: user.riskAppetite
      },
      select: {
        id: true,
        name: true,
        investmentType: true,
        tenureMonths: true,
        annualYield: true,
        riskLevel: true,
        minInvestment: true,
        maxInvestment: true,
        description: true
      },
      orderBy: {
        annualYield: 'desc'
      },
      take: 10
    });

    // Generate AI recommendations
    const aiRecommendations = await AIService.getProductRecommendations(
      user.riskAppetite,
      products
    );

    res.json({
      success: true,
      data: {
        userRiskAppetite: user.riskAppetite,
        recommendedProducts: products,
        aiInsights: aiRecommendations
      }
    });
  } catch (error) {
    logger.error('Get recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get recommendations'
    });
  }
});

// Get product statistics (admin only)
router.get('/admin/statistics', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [
      totalProducts,
      productsByType,
      productsByRisk,
      averageYield,
      totalInvestments
    ] = await Promise.all([
      prisma.investmentProduct.count(),
      prisma.investmentProduct.groupBy({
        by: ['investmentType'],
        _count: true
      }),
      prisma.investmentProduct.groupBy({
        by: ['riskLevel'],
        _count: true
      }),
      prisma.investmentProduct.aggregate({
        _avg: {
          annualYield: true
        }
      }),
      prisma.investment.count({
        where: {
          product: {
            isNot: null
          }
        }
      })
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        productsByType,
        productsByRisk,
        averageYield: averageYield._avg.annualYield,
        totalInvestments
      }
    });
  } catch (error) {
    logger.error('Get product statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product statistics'
    });
  }
});

export default router;
