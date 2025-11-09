const express = require('express');
const { Faculty, Meeting, Student } = require('../models');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get faculty profile
router.get('/faculty/me', requireRole(['faculty']), async (req, res) => {
  try {
    const faculty = await Faculty.findByPk(req.user.userId);
    if (!faculty) {
      return res.status(404).json({ error: 'Faculty not found' });
    }

    res.json({
      faculty_id: faculty.faculty_id,
      name: faculty.name,
      department: faculty.department,
      current_location: faculty.current_location,
      availability_status: faculty.availability_status
    });
  } catch (error) {
    console.error('Get faculty profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update faculty status and location
router.patch('/faculty/me/status', requireRole(['faculty']), async (req, res) => {
  try {
    const { availability_status, current_location } = req.body;

    const faculty = await Faculty.findByPk(req.user.userId);
    if (!faculty) {
      return res.status(404).json({ error: 'Faculty not found' });
    }

    const updates = {};
    if (availability_status !== undefined) updates.availability_status = availability_status;
    if (current_location !== undefined) updates.current_location = current_location;

    await faculty.update(updates);

    // Emit real-time update to all students
    const io = req.app.get('io');
    io.emit('faculty_status_update', {
      faculty_id: faculty.faculty_id,
      name: faculty.name,
      department: faculty.department,
      current_location: faculty.current_location,
      availability_status: faculty.availability_status
    });

    res.json({
      faculty_id: faculty.faculty_id,
      name: faculty.name,
      department: faculty.department,
      current_location: faculty.current_location,
      availability_status: faculty.availability_status
    });
  } catch (error) {
    console.error('Update faculty status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get pending meeting requests for faculty
router.get('/meetings/inbox', requireRole(['faculty']), async (req, res) => {
  try {
    const meetings = await Meeting.findAll({
      where: { 
        faculty_id: req.user.userId,
        status: 'Pending'
      },
      include: [{
        model: Student,
        attributes: ['name', 'department']
      }],
      order: [['created_at', 'DESC']]
    });

    res.json(meetings);
  } catch (error) {
    console.error('Get meeting inbox error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Accept/reject/reschedule meeting
router.patch('/meetings/:id/action', requireRole(['faculty']), async (req, res) => {
  try {
    const { action, new_datetime } = req.body;
    const meetingId = req.params.id;

    if (!['accept', 'reject', 'reschedule'].includes(action)) {
      return res.status(400).json({ error: 'Invalid action' });
    }

    const meeting = await Meeting.findOne({
      where: {
        meeting_id: meetingId,
        faculty_id: req.user.userId,
        status: 'Pending'
      }
    });

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    let status;
    let updates = {};

    switch (action) {
      case 'accept':
        status = 'Accepted';
        break;
      case 'reject':
        status = 'Rejected';
        break;
      case 'reschedule':
        if (!new_datetime) {
          return res.status(400).json({ error: 'New datetime required for reschedule' });
        }
        status = 'Rescheduled';
        updates.meeting_datetime = new Date(new_datetime);
        break;
    }

    updates.status = status;
    await meeting.update(updates);

    // Emit real-time update to student
    const io = req.app.get('io');
    io.to(`student_${meeting.student_email}`).emit('meeting_update', {
      meeting_id: meeting.meeting_id,
      status,
      meeting_datetime: updates.meeting_datetime || meeting.meeting_datetime,
      action
    });

    res.json({ message: `Meeting ${action}ed successfully`, meeting });
  } catch (error) {
    console.error('Meeting action error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;