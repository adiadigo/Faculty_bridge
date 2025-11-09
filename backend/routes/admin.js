const express = require('express');
const bcrypt = require('bcrypt');
const { Student, Faculty, Admin, Meeting } = require('../models');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// All routes require admin authentication
router.use(authenticateToken);
router.use(requireRole(['admin']));

// Get all users
router.get('/users', async (req, res) => {
  try {
    const students = await Student.findAll({
      attributes: ['student_email', 'name', 'department']
    });
    const faculty = await Faculty.findAll({
      attributes: ['faculty_id', 'name', 'department', 'current_location', 'availability_status']
    });
    const admins = await Admin.findAll({
      attributes: ['admin_id', 'username']
    });

    res.json({
      students,
      faculty,
      admins
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add new student
router.post('/users/students', async (req, res) => {
  try {
    const { student_email, password, name, department } = req.body;

    if (!student_email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    const existingStudent = await Student.findByPk(student_email);
    if (existingStudent) {
      return res.status(409).json({ error: 'Student already exists' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const student = await Student.create({
      student_email,
      password_hash,
      name,
      department
    });

    res.status(201).json({
      student_email: student.student_email,
      name: student.name,
      department: student.department
    });
  } catch (error) {
    console.error('Add student error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add new faculty
router.post('/users/faculty', async (req, res) => {
  try {
    const { faculty_id, password, name, department } = req.body;

    if (!faculty_id || !password || !name || !department) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const existingFaculty = await Faculty.findByPk(faculty_id);
    if (existingFaculty) {
      return res.status(409).json({ error: 'Faculty already exists' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const faculty = await Faculty.create({
      faculty_id,
      password_hash,
      name,
      department,
      availability_status: 'Available'
    });

    res.status(201).json({
      faculty_id: faculty.faculty_id,
      name: faculty.name,
      department: faculty.department,
      availability_status: faculty.availability_status
    });
  } catch (error) {
    console.error('Add faculty error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete student
router.delete('/users/students/:email', async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.email);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    await student.destroy();
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete faculty
router.delete('/users/faculty/:id', async (req, res) => {
  try {
    const faculty = await Faculty.findByPk(req.params.id);
    if (!faculty) {
      return res.status(404).json({ error: 'Faculty not found' });
    }

    await faculty.destroy();
    res.json({ message: 'Faculty deleted successfully' });
  } catch (error) {
    console.error('Delete faculty error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all meetings
router.get('/meetings', async (req, res) => {
  try {
    const meetings = await Meeting.findAll({
      include: [
        {
          model: Student,
          attributes: ['name', 'department']
        },
        {
          model: Faculty,
          attributes: ['name', 'department']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json(meetings);
  } catch (error) {
    console.error('Get all meetings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;