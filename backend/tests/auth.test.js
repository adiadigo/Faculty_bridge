const request = require('supertest');
const { app } = require('../server');
const { sequelize } = require('../models');

describe('Authentication', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
    // Run seeders
    const { execSync } = require('child_process');
    execSync('npm run seed', { cwd: __dirname + '/..' });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('POST /api/auth/login', () => {
    it('should login student with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          usernameOrEmail: 'alice@example.edu',
          password: 'Student@123'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('role', 'student');
      expect(response.body.user).toHaveProperty('name', 'Alice Johnson');
    });

    it('should login faculty with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          usernameOrEmail: 'f001',
          password: 'Faculty@123'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('role', 'faculty');
      expect(response.body.user).toHaveProperty('name', 'Dr. Sharma');
    });

    it('should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          usernameOrEmail: 'alice@example.edu',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error', 'Invalid credentials');
    });

    it('should require username and password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          usernameOrEmail: 'alice@example.edu'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'Username/email and password required');
    });
  });
});