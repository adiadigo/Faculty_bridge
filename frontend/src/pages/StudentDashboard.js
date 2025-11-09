import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { studentAPI } from '../services/api';

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const { notifications, clearNotification } = useSocket();
  const [faculty, setFaculty] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState('');
  const [meetingForm, setMeetingForm] = useState({
    meeting_datetime: '',
    topic: '',
    category: 'Doubt'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadFaculty();
    loadMeetings();
  }, []);

  const loadFaculty = async () => {
    try {
      const response = await studentAPI.getFaculty();
      setFaculty(response.data);
    } catch (error) {
      setError('Failed to load faculty');
    }
  };

  const loadMeetings = async () => {
    try {
      const response = await studentAPI.getMeetings();
      setMeetings(response.data);
    } catch (error) {
      setError('Failed to load meetings');
    }
  };

  const handleMeetingSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await studentAPI.createMeeting({
        faculty_id: selectedFaculty,
        ...meetingForm
      });
      
      setShowMeetingForm(false);
      setMeetingForm({
        meeting_datetime: '',
        topic: '',
        category: 'Doubt'
      });
      setSelectedFaculty('');
      loadMeetings();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create meeting');
    }
    
    setLoading(false);
  };

  const requestMeeting = (facultyId) => {
    setSelectedFaculty(facultyId);
    setShowMeetingForm(true);
  };

  return (
    <div>
      <header className="header">
        <h1>Student Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user.name}</span>
          <div className="notification-bell">
            🔔
            {notifications.length > 0 && (
              <span className="notification-count">{notifications.length}</span>
            )}
          </div>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="dashboard">
        {error && <div className="error">{error}</div>}
        
        <div className="dashboard-grid">
          <div className="card">
            <h3>Available Faculty</h3>
            <div className="faculty-list">
              {faculty.map((f) => (
                <div key={f.faculty_id} className="faculty-item">
                  <div className="faculty-info">
                    <h4>{f.name}</h4>
                    <p>{f.department}</p>
                    <p>Location: {f.current_location || 'Not specified'}</p>
                  </div>
                  <div>
                    <span className={`status ${f.availability_status.toLowerCase()}`}>
                      {f.availability_status}
                    </span>
                    <button 
                      onClick={() => requestMeeting(f.faculty_id)}
                      className="btn btn-small"
                      style={{ marginTop: '0.5rem' }}
                      disabled={f.availability_status === 'Busy'}
                    >
                      Request Meeting
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>My Meetings</h3>
            <div className="meeting-list">
              {meetings.map((meeting) => (
                <div key={meeting.meeting_id} className="meeting-item">
                  <h4>{meeting.topic}</h4>
                  <p><strong>Faculty:</strong> {meeting.Faculty?.name}</p>
                  <p><strong>Date:</strong> {new Date(meeting.meeting_datetime).toLocaleString()}</p>
                  <p><strong>Category:</strong> {meeting.category}</p>
                  <p><strong>Status:</strong> 
                    <span className={`status ${meeting.status.toLowerCase()}`}>
                      {meeting.status}
                    </span>
                  </p>
                </div>
              ))}
              {meetings.length === 0 && (
                <p>No meetings scheduled</p>
              )}
            </div>
          </div>
        </div>

        {/* Notifications */}
        {notifications.length > 0 && (
          <div className="card" style={{ marginTop: '2rem' }}>
            <h3>Notifications</h3>
            {notifications.map((notification) => (
              <div key={notification.id} className="meeting-item">
                <p>{notification.message}</p>
                <button 
                  onClick={() => clearNotification(notification.id)}
                  className="btn btn-small"
                >
                  Dismiss
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Meeting Request Modal */}
      {showMeetingForm && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Request Meeting</h3>
              <button 
                onClick={() => setShowMeetingForm(false)}
                className="close-btn"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleMeetingSubmit}>
              <div className="form-group">
                <label>Date & Time</label>
                <input
                  type="datetime-local"
                  value={meetingForm.meeting_datetime}
                  onChange={(e) => setMeetingForm({
                    ...meetingForm,
                    meeting_datetime: e.target.value
                  })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Topic</label>
                <input
                  type="text"
                  value={meetingForm.topic}
                  onChange={(e) => setMeetingForm({
                    ...meetingForm,
                    topic: e.target.value
                  })}
                  required
                  placeholder="Meeting topic"
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  value={meetingForm.category}
                  onChange={(e) => setMeetingForm({
                    ...meetingForm,
                    category: e.target.value
                  })}
                >
                  <option value="Doubt">Doubt</option>
                  <option value="Project">Project</option>
                  <option value="Career">Career Guidance</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Requesting...' : 'Request Meeting'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;