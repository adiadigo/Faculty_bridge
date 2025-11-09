import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { facultyAPI } from '../services/api';

const FacultyDashboard = () => {
  const { user, logout } = useAuth();
  const { notifications, clearNotification } = useSocket();
  const [profile, setProfile] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [statusForm, setStatusForm] = useState({
    availability_status: '',
    current_location: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProfile();
    loadMeetings();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await facultyAPI.getProfile();
      setProfile(response.data);
      setStatusForm({
        availability_status: response.data.availability_status,
        current_location: response.data.current_location || ''
      });
    } catch (error) {
      setError('Failed to load profile');
    }
  };

  const loadMeetings = async () => {
    try {
      const response = await facultyAPI.getInbox();
      setMeetings(response.data);
    } catch (error) {
      setError('Failed to load meetings');
    }
  };

  const updateStatus = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await facultyAPI.updateStatus(statusForm);
      loadProfile();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to update status');
    }
    
    setLoading(false);
  };

  const handleMeetingAction = async (meetingId, action, newDatetime = null) => {
    try {
      const payload = { action };
      if (newDatetime) {
        payload.new_datetime = newDatetime;
      }
      
      await facultyAPI.actionMeeting(meetingId, payload);
      loadMeetings();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to process meeting');
    }
  };

  const handleReschedule = (meetingId) => {
    const newDatetime = prompt('Enter new date and time (YYYY-MM-DDTHH:MM):');
    if (newDatetime) {
      handleMeetingAction(meetingId, 'reschedule', newDatetime);
    }
  };

  return (
    <div>
      <header className="header">
        <h1>Faculty Dashboard</h1>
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
            <h3>Update Status</h3>
            {profile && (
              <form onSubmit={updateStatus}>
                <div className="form-group">
                  <label>Availability Status</label>
                  <select
                    value={statusForm.availability_status}
                    onChange={(e) => setStatusForm({
                      ...statusForm,
                      availability_status: e.target.value
                    })}
                  >
                    <option value="Available">Available</option>
                    <option value="Busy">Busy</option>
                    <option value="In Meeting">In Meeting</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Current Location</label>
                  <input
                    type="text"
                    value={statusForm.current_location}
                    onChange={(e) => setStatusForm({
                      ...statusForm,
                      current_location: e.target.value
                    })}
                    placeholder="e.g., Room 101, Library"
                  />
                </div>
                <button type="submit" className="btn" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Status'}
                </button>
              </form>
            )}
          </div>

          <div className="card">
            <h3>Meeting Requests</h3>
            <div className="meeting-list">
              {meetings.map((meeting) => (
                <div key={meeting.meeting_id} className="meeting-item">
                  <h4>{meeting.topic}</h4>
                  <p><strong>Student:</strong> {meeting.Student?.name}</p>
                  <p><strong>Email:</strong> {meeting.student_email}</p>
                  <p><strong>Date:</strong> {new Date(meeting.meeting_datetime).toLocaleString()}</p>
                  <p><strong>Category:</strong> {meeting.category}</p>
                  <div className="meeting-actions">
                    <button 
                      onClick={() => handleMeetingAction(meeting.meeting_id, 'accept')}
                      className="btn btn-small btn-success"
                    >
                      Accept
                    </button>
                    <button 
                      onClick={() => handleMeetingAction(meeting.meeting_id, 'reject')}
                      className="btn btn-small btn-danger"
                    >
                      Reject
                    </button>
                    <button 
                      onClick={() => handleReschedule(meeting.meeting_id)}
                      className="btn btn-small btn-warning"
                    >
                      Reschedule
                    </button>
                  </div>
                </div>
              ))}
              {meetings.length === 0 && (
                <p>No pending meeting requests</p>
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
    </div>
  );
};

export default FacultyDashboard;