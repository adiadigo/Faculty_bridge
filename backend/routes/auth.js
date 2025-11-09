const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Student, Faculty, Admin } = require('../models');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { usernameOrEmail, password } = req.body;

    if (!usernameOrEmail || !password) {
      return res.status(400).json({ error: 'Username/email and password required' });
    }

    let user = null;
    let role = null;

    // Check students
    user = await Student.findByPk(usernameOrEmail);
    if (user) {
      role = 'student';
    } else {
      // Check faculty
      user = await Faculty.findByPk(usernameOrEmail);
      if (user) {
        role = 'faculty';
      } else {
        // Check admin
        user = await Admin.findOne({ where: { username: usernameOrEmail } });
        if (user) {
          role = 'admin';
        }
      }
    }

    if (!user || !await bcrypt.compare(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { 
        userId: role === 'student' ? user.student_email : 
                role === 'faculty' ? user.faculty_id : 
                user.admin_id,
        role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      role,
      user: {
        id: role === 'student' ? user.student_email : 
            role === 'faculty' ? user.faculty_id : 
            user.admin_id,
        name: user.name || user.username,
        role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;