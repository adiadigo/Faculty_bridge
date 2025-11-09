const express = require('express');
const { Student, Faculty, Meeting } = require('../models');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get student profile
router.get('/students/me', requireRole(['student']), async (req, res) => {
  try {
    const student = await Student.findByPk(req.user.userId);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({
      student_email: student.student_email,
      name: student.name,
      department: student.department
    });
  } catch (error) {
    console.error('Get student profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all faculty with availability
router.get('/faculty', requireRole(['student']), async (req, res) => {
  try {
    const faculty = await Faculty.findAll({
      attributes: ['faculty_id', 'name', 'department', 'current_location', 'availability_status']
    });

    res.json(faculty);
  } catch (error) {
    console.error('Get faculty error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create meeting request
router.post('/meetings', requireRole(['student']), async (req, res) => {
  try {
    const { faculty_id, meeting_datetime, topic, category } = req.body;

    if (!faculty_id || !meeting_datetime || !topic || !category) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if faculty exists
    const faculty = await Faculty.findByPk(faculty_id);
    if (!faculty) {
      return res.status(404).json({ error: 'Faculty not found' });
    }

    const meeting = await Meeting.create({
      student_email: req.user.userId,
      faculty_id,
      meeting_datetime: new Date(meeting_datetime),
      topic,
      category,
      status: 'Pending'
    });

    // Emit real-time notification to faculty
    const io = req.app.get('io');
    io.to(`faculty_${faculty_id}`).emit('new_meeting', {
      meeting_id: meeting.meeting_id,
      student_email: req.user.userId,
      meeting_datetime,
      topic,
      category,
      status: 'Pending'
    });

    res.status(201).json(meeting);
  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get student's meetings
router.get('/meetings', requireRole(['student']), async (req, res) => {
  try {
    const meetings = await Meeting.findAll({
      where: { student_email: req.user.userId },
      include: [{
        model: Faculty,
        attributes: ['name', 'department']
      }],
      order: [['created_at', 'DESC']]
    });

    res.json(meetings);
  } catch (error) {
    console.error('Get meetings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Post feedback for completed meeting
router.post('/meetings/:id/feedback', requireRole(['student']), async (req, res) => {
  try {
    const { feedback } = req.body;
    const meetingId = req.params.id;

    const meeting = await Meeting.findOne({
      where: {
        meeting_id: meetingId,
        student_email: req.user.userId,
        status: 'Accepted'
      }
    });

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found or not completed' });
    }

    await meeting.update({ feedback });
    res.json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;