import request from 'supertest';
import app from '../server.js';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

describe('Product Routes', () => {
  let authToken;
  let adminToken;
  let testProduct;

  beforeEach(async () => {
    // Clean up test data
    await prisma.transactionLog.deleteMany();
    await prisma.investment.deleteMany();
    await prisma.investmentProduct.deleteMany();
    await prisma.user.deleteMany();

    // Create test users
    const hashedPassword = await bcrypt.hash('Password@123', 12);
    
    // Regular user
    await prisma.user.create({
      data: {
        id: 'test-user-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@test.com',
        passwordHash: hashedPassword,
        riskAppetite: 'MODERATE'
      }
    });

    // Admin user
    await prisma.user.create({
      data: {
        id: 'admin-user-id',
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@gripinvest.com',
        passwordHash: hashedPassword,
        riskAppetite: 'MODERATE'
      }
    });

    // Generate tokens
    authToken = jwt.sign(
      { userId: 'test-user-id', email: 'john.doe@test.com' },
      process.env.JWT_SECRET || 'test-secret',
      { expiresIn: '1h' }
    );

    adminToken = jwt.sign(
      { userId: 'admin-user-id', email: 'admin@gripinvest.com' },
      process.env.JWT_SECRET || 'test-secret',
      { expiresIn: '1h' }
    );

    // Create test product
    testProduct = await prisma.investmentProduct.create({
      data: {
        id: 'test-product-id',
        name: 'Test Bond',
        investmentType: 'BOND',
        tenureMonths: 12,
        annualYield: 7.5,
        riskLevel: 'LOW',
        minInvestment: 1000,
        maxInvestment: 100000,
        description: 'Test bond product'
      }
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('GET /api/products', () => {
    it('should return all products', async () => {
      const response = await request(app)
        .get('/api/products')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.products).toBeDefined();
      expect(response.body.data.products.length).toBeGreaterThan(0);
    });

    it('should filter products by type', async () => {
      const response = await request(app)
        .get('/api/products?type=bond')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.products.every(p => p.investmentType === 'BOND')).toBe(true);
    });

    it('should filter products by risk level', async () => {
      const response = await request(app)
        .get('/api/products?riskLevel=low')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.products.every(p => p.riskLevel === 'LOW')).toBe(true);
    });

    it('should paginate results', async () => {
      const response = await request(app)
        .get('/api/products?page=1&limit=1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.products.length).toBe(1);
      expect(response.body.data.pagination.page).toBe(1);
      expect(response.body.data.pagination.limit).toBe(1);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should return single product', async () => {
      const response = await request(app)
        .get(`/api/products/${testProduct.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.product.id).toBe(testProduct.id);
    });

    it('should return 404 for non-existent product', async () => {
      const response = await request(app)
        .get('/api/products/non-existent-id')
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/products', () => {
    it('should create product as admin', async () => {
      const productData = {
        name: 'New Bond',
        investmentType: 'bond',
        tenureMonths: 24,
        annualYield: 8.0,
        riskLevel: 'moderate',
        minInvestment: 5000,
        maxInvestment: 200000,
        description: 'New bond product'
      };

      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(productData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.product.name).toBe(productData.name);
    });

    it('should reject non-admin users', async () => {
      const productData = {
        name: 'New Bond',
        investmentType: 'bond',
        tenureMonths: 24,
        annualYield: 8.0,
        riskLevel: 'moderate'
      };

      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send(productData)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.details).toBeDefined();
    });
  });

  describe('PUT /api/products/:id', () => {
    it('should update product as admin', async () => {
      const updateData = {
        name: 'Updated Bond',
        annualYield: 9.0
      };

      const response = await request(app)
        .put(`/api/products/${testProduct.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.product.name).toBe(updateData.name);
      expect(response.body.data.product.annualYield).toBe(updateData.annualYield);
    });

    it('should return 404 for non-existent product', async () => {
      const response = await request(app)
        .put('/api/products/non-existent-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('should delete product as admin', async () => {
      const response = await request(app)
        .delete(`/api/products/${testProduct.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify product is deleted
      const getResponse = await request(app)
        .get(`/api/products/${testProduct.id}`)
        .expect(404);
    });

    it('should prevent deletion of product with active investments', async () => {
      // Create investment for the product
      await prisma.investment.create({
        data: {
          id: 'test-investment-id',
          userId: 'test-user-id',
          productId: testProduct.id,
          amount: 10000,
          expectedReturn: 750,
          maturityDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        }
      });

      const response = await request(app)
        .delete(`/api/products/${testProduct.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('active investments');
    });
  });

  describe('GET /api/products/recommendations/:userId', () => {
    it('should return product recommendations', async () => {
      const response = await request(app)
        .get(`/api/products/recommendations/test-user-id`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.userRiskAppetite).toBe('MODERATE');
      expect(response.body.data.recommendedProducts).toBeDefined();
    });

    it('should return 404 for non-existent user', async () => {
      const response = await request(app)
        .get('/api/products/recommendations/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});
