import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';
import { AIService } from '../utils/aiService.js';
import { logger } from '../utils/logger.js';

const router = express.Router();
const prisma = new PrismaClient();

// Get user's transaction logs
router.get('/my-logs', authenticateToken, async (req, res) => {
  try {
    const { 
      statusCode, 
      method, 
      startDate, 
      endDate,
      page = 1, 
      limit = 10 
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build where clause
    const where = {
      userId: req.user.id
    };

    if (statusCode) {
      where.statusCode = parseInt(statusCode);
    }

    if (method) {
      where.httpMethod = method.toUpperCase();
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [logs, total] = await Promise.all([
      prisma.transactionLog.findMany({
        where,
        skip,
        take,
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.transactionLog.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get user logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction logs'
    });
  }
});

// Get logs by email (admin only)
router.get('/by-email/:email', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (!req.user.email.includes('admin')) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const { email } = req.params;
    const { 
      statusCode, 
      method, 
      startDate, 
      endDate,
      page = 1, 
      limit = 10 
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build where clause
    const where = {
      email
    };

    if (statusCode) {
      where.statusCode = parseInt(statusCode);
    }

    if (method) {
      where.httpMethod = method.toUpperCase();
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [logs, total] = await Promise.all([
      prisma.transactionLog.findMany({
        where,
        skip,
        take,
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.transactionLog.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        email,
        logs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get logs by email error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction logs'
    });
  }
});

// Get error summary with AI analysis
router.get('/error-summary', authenticateToken, async (req, res) => {
  try {
    const { userId, email, days = 30 } = req.query;

    // Build where clause
    const where = {
      statusCode: {
        gte: 400
      },
      createdAt: {
        gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      }
    };

    // If user is not admin, only show their own logs
    if (!req.user.email.includes('admin')) {
      where.userId = req.user.id;
    } else {
      // Admin can specify userId or email
      if (userId) {
        where.userId = userId;
      } else if (email) {
        where.email = email;
      }
    }

    const errorLogs = await prisma.transactionLog.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      },
      take: 100 // Limit for AI analysis
    });

    // Group errors by type
    const errorSummary = errorLogs.reduce((acc, log) => {
      const key = `${log.statusCode}-${log.endpoint}`;
      if (!acc[key]) {
        acc[key] = {
          statusCode: log.statusCode,
          endpoint: log.endpoint,
          method: log.httpMethod,
          count: 0,
          lastOccurrence: log.createdAt,
          errorMessages: new Set()
        };
      }
      acc[key].count++;
      if (log.errorMessage) {
        acc[key].errorMessages.add(log.errorMessage);
      }
      return acc;
    }, {});

    // Convert Set to Array for JSON serialization
    Object.values(errorSummary).forEach(summary => {
      summary.errorMessages = Array.from(summary.errorMessages);
    });

    // Generate AI summary
    const aiSummary = await AIService.summarizeTransactionErrors(
      userId || email || req.user.id,
      errorLogs.slice(0, 20) // Send recent errors for analysis
    );

    res.json({
      success: true,
      data: {
        errorSummary: Object.values(errorSummary),
        totalErrors: errorLogs.length,
        period: `${days} days`,
        aiInsights: aiSummary
      }
    });
  } catch (error) {
    logger.error('Get error summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch error summary'
    });
  }
});

// Get transaction statistics
router.get('/statistics', authenticateToken, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // Build where clause
    const where = {
      createdAt: {
        gte: startDate
      }
    };

    // If user is not admin, only show their own logs
    if (!req.user.email.includes('admin')) {
      where.userId = req.user.id;
    }

    const [
      totalRequests,
      successfulRequests,
      errorRequests,
      requestsByMethod,
      requestsByEndpoint,
      requestsByDay
    ] = await Promise.all([
      prisma.transactionLog.count({ where }),
      prisma.transactionLog.count({
        where: {
          ...where,
          statusCode: {
            gte: 200,
            lt: 400
          }
        }
      }),
      prisma.transactionLog.count({
        where: {
          ...where,
          statusCode: {
            gte: 400
          }
        }
      }),
      prisma.transactionLog.groupBy({
        by: ['httpMethod'],
        where,
        _count: true
      }),
      prisma.transactionLog.groupBy({
        by: ['endpoint'],
        where,
        _count: true,
        orderBy: {
          _count: {
            endpoint: 'desc'
          }
        },
        take: 10
      }),
      prisma.transactionLog.groupBy({
        by: ['createdAt'],
        where,
        _count: true
      })
    ]);

    // Process daily data
    const dailyData = {};
    requestsByDay.forEach(day => {
      const date = day.createdAt.toISOString().split('T')[0];
      dailyData[date] = day._count;
    });

    res.json({
      success: true,
      data: {
        period: `${days} days`,
        totalRequests,
        successfulRequests,
        errorRequests,
        successRate: totalRequests > 0 ? (successfulRequests / totalRequests) * 100 : 0,
        errorRate: totalRequests > 0 ? (errorRequests / totalRequests) * 100 : 0,
        requestsByMethod,
        topEndpoints: requestsByEndpoint,
        dailyData
      }
    });
  } catch (error) {
    logger.error('Get transaction statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction statistics'
    });
  }
});

// Get all transaction logs (admin only)
router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (!req.user.email.includes('admin')) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const { 
      userId,
      email,
      statusCode, 
      method, 
      startDate, 
      endDate,
      page = 1, 
      limit = 10 
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build where clause
    const where = {};

    if (userId) {
      where.userId = userId;
    }

    if (email) {
      where.email = email;
    }

    if (statusCode) {
      where.statusCode = parseInt(statusCode);
    }

    if (method) {
      where.httpMethod = method.toUpperCase();
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [logs, total] = await Promise.all([
      prisma.transactionLog.findMany({
        where,
        skip,
        take,
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.transactionLog.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get all logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction logs'
    });
  }
});

export default router;
