import express from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.js';

const router = express.Router();
const prisma = new PrismaClient();

// Health check endpoint
router.get('/', async (req, res) => {
  try {
    const startTime = Date.now();
    
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    const dbResponseTime = Date.now() - startTime;

    // Get basic system info
    const memoryUsage = process.memoryUsage();
    const uptime = process.uptime();

    // Get database stats
    const [userCount, productCount, investmentCount] = await Promise.all([
      prisma.user.count(),
      prisma.investmentProduct.count(),
      prisma.investment.count()
    ]);

    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(uptime),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      services: {
        database: {
          status: 'connected',
          responseTime: `${dbResponseTime}ms`,
          stats: {
            users: userCount,
            products: productCount,
            investments: investmentCount
          }
        },
        memory: {
          used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
          total: Math.round(memoryUsage.heapTotal / 1024 / 1024),
          external: Math.round(memoryUsage.external / 1024 / 1024)
        }
      }
    };

    res.json(healthStatus);
  } catch (error) {
    logger.error('Health check failed:', error);
    
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Database connection failed',
      services: {
        database: {
          status: 'disconnected',
          error: error.message
        }
      }
    });
  }
});

// Detailed health check (admin only)
router.get('/detailed', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const jwt = await import('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user is admin
    if (!decoded.email.includes('admin')) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const startTime = Date.now();
    
    // Comprehensive health checks
    const [
      dbCheck,
      userCount,
      productCount,
      investmentCount,
      recentErrors
    ] = await Promise.all([
      prisma.$queryRaw`SELECT 1`,
      prisma.user.count(),
      prisma.investmentProduct.count(),
      prisma.investment.count(),
      prisma.transactionLog.count({
        where: {
          statusCode: { gte: 400 },
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        }
      })
    ]);

    const dbResponseTime = Date.now() - startTime;
    const memoryUsage = process.memoryUsage();
    const uptime = process.uptime();

    const detailedHealth = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(uptime),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      services: {
        database: {
          status: 'connected',
          responseTime: `${dbResponseTime}ms`,
          stats: {
            users: userCount,
            products: productCount,
            investments: investmentCount,
            recentErrors: recentErrors
          }
        },
        memory: {
          used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
          total: Math.round(memoryUsage.heapTotal / 1024 / 1024),
          external: Math.round(memoryUsage.external / 1024 / 1024),
          rss: Math.round(memoryUsage.rss / 1024 / 1024)
        },
        system: {
          nodeVersion: process.version,
          platform: process.platform,
          arch: process.arch,
          pid: process.pid
        }
      },
      performance: {
        dbResponseTime: dbResponseTime,
        memoryUsagePercent: Math.round((memoryUsage.heapUsed / memoryUsage.heapTotal) * 100)
      }
    };

    res.json(detailedHealth);
  } catch (error) {
    logger.error('Detailed health check failed:', error);
    
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message,
      services: {
        database: {
          status: 'disconnected',
          error: error.message
        }
      }
    });
  }
});

export default router;
