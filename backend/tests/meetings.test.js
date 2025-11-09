const request = require('supertest');
const { app } = require('../server');
const { sequelize } = require('../models');

describe('Meetings', () => {
  let studentToken;
  let facultyToken;

  beforeAll(async () => {
    await sequelize.sync({ force: true });
    // Run seeders
    const { execSync } = require('child_process');
    execSync('npm run seed', { cwd: __dirname + '/..' });

    // Get student token
    const studentLogin = await request(app)
      .post('/api/auth/login')
      .send({
        usernameOrEmail: 'alice@example.edu',
        password: 'Student@123'
      });
    studentToken = studentLogin.body.token;

    // Get faculty token
    const facultyLogin = await request(app)
      .post('/api/auth/login')
      .send({
        usernameOrEmail: 'f001',
        password: 'Faculty@123'
      });
    facultyToken = facultyLogin.body.token;
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('POST /api/students/meetings', () => {
    it('should create a meeting request', async () => {
      const response = await request(app)
        .post('/api/students/meetings')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          faculty_id: 'f001',
          meeting_datetime: '2025-11-10T14:00:00Z',
          topic: 'Doubt in assignment',
          category: 'Doubt'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('meeting_id');
      expect(response.body).toHaveProperty('status', 'Pending');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/students/meetings')
        .send({
          faculty_id: 'f001',
          meeting_datetime: '2025-11-10T14:00:00Z',
          topic: 'Doubt in assignment',
          category: 'Doubt'
        });

      expect(response.status).toBe(401);
    });

    it('should require all fields', async () => {
      const response = await request(app)
        .post('/api/students/meetings')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          faculty_id: 'f001',
          topic: 'Doubt in assignment'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'All fields are required');
    });
  });

  describe('GET /api/students/meetings', () => {
    it('should get student meetings', async () => {
      const response = await request(app)
        .get('/api/students/meetings')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/faculty/meetings/inbox', () => {
    it('should get faculty meeting inbox', async () => {
      const response = await request(app)
        .get('/api/faculty/meetings/inbox')
        .set('Authorization', `Bearer ${facultyToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });
});