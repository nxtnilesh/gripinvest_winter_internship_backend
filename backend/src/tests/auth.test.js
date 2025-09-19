import request from 'supertest';
import app from '../server.js';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

describe('Authentication Routes', () => {
  beforeEach(async () => {
    // Clean up test data
    await prisma.transactionLog.deleteMany();
    await prisma.investment.deleteMany();
    await prisma.investmentProduct.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/auth/signup', () => {
    it('should create a new user successfully', async () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@test.com',
        password: 'Password@123',
        riskAppetite: 'moderate'
      };

      const response = await request(app)
        .post('/api/auth/signup')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.user.firstName).toBe(userData.firstName);
      expect(response.body.data.token).toBeDefined();
    });

    it('should return error for duplicate email', async () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@test.com',
        password: 'Password@123',
        riskAppetite: 'moderate'
      };

      // Create first user
      await request(app)
        .post('/api/auth/signup')
        .send(userData);

      // Try to create user with same email
      const response = await request(app)
        .post('/api/auth/signup')
        .send(userData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already exists');
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.details).toBeDefined();
    });

    it('should validate password strength', async () => {
      const userData = {
        firstName: 'John',
        email: 'john.doe@test.com',
        password: 'weak',
        riskAppetite: 'moderate'
      };

      const response = await request(app)
        .post('/api/auth/signup')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.details).toContain('Password must contain');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create test user
      const hashedPassword = await bcrypt.hash('Password@123', 12);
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
    });

    it('should login successfully with valid credentials', async () => {
      const loginData = {
        email: 'john.doe@test.com',
        password: 'Password@123'
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(loginData.email);
      expect(response.body.data.token).toBeDefined();
    });

    it('should return error for invalid email', async () => {
      const loginData = {
        email: 'nonexistent@test.com',
        password: 'Password@123'
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid email or password');
    });

    it('should return error for invalid password', async () => {
      const loginData = {
        email: 'john.doe@test.com',
        password: 'WrongPassword'
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid email or password');
    });
  });

  describe('POST /api/auth/password-feedback', () => {
    it('should provide password feedback', async () => {
      const response = await request(app)
        .post('/api/auth/password-feedback')
        .send({ password: 'weakpassword' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.feedback).toBeDefined();
    });

    it('should return error for missing password', async () => {
      const response = await request(app)
        .post('/api/auth/password-feedback')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/profile', () => {
    let authToken;

    beforeEach(async () => {
      // Create test user and get token
      const hashedPassword = await bcrypt.hash('Password@123', 12);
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

      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'john.doe@test.com',
          password: 'Password@123'
        });

      authToken = loginResponse.body.data.token;
    });

    it('should return user profile with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('john.doe@test.com');
    });

    it('should return error without token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should return error with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});
