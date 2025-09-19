import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const requestLogger = async (req, res, next) => {
  const startTime = Date.now();
  
  // Store original res.end
  const originalEnd = res.end;
  
  // Override res.end to log after response is sent
  res.end = function(chunk, encoding) {
    const duration = Date.now() - startTime;
    
    // Log transaction asynchronously (don't block response)
    setImmediate(async () => {
      try {
        await prisma.transactionLog.create({
          data: {
            userId: req.user?.id || null,
            email: req.user?.email || null,
            endpoint: req.originalUrl,
            httpMethod: req.method,
            statusCode: res.statusCode,
            errorMessage: res.statusCode >= 400 ? res.get('error-message') : null
          }
        });
      } catch (error) {
        console.error('Failed to log transaction:', error);
      }
    });
    
    // Call original end method
    originalEnd.call(this, chunk, encoding);
  };
  
  next();
};
