import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { adminAPI } from '../services/api';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState({ students: [], faculty: [], admins: [] });
  const [meetings, setMeetings] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addType, setAddType] = useState('student');
  const [addForm, setAddForm] = useState({
    student_email: '',
    faculty_id: '',
    password: '',
    name: '',
    department: '',
    username: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'meetings') {
      loadMeetings();
    }
  }, [activeTab]);

  const loadUsers = async () => {
    try {
      const response = await adminAPI.getUsers();
      setUsers(response.data);
    } catch (error) {
      setError('Failed to load users');
    }
  };

  const loadMeetings = async () => {
    try {
      const response = await adminAPI.getMeetings();
      setMeetings(response.data);
    } catch (error) {
      setError('Failed to load meetings');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (addType === 'student') {
        await adminAPI.addStudent({
          student_email: addForm.student_email,
          password: addForm.password,
          name: addForm.name,
          department: addForm.department
        });
      } else if (addType === 'faculty') {
        await adminAPI.addFaculty({
          faculty_id: addForm.faculty_id,
          password: addForm.password,
          name: addForm.name,
          department: addForm.department
        });
      }
      
      setShowAddForm(false);
      setAddForm({
        student_email: '',
        faculty_id: '',
        password: '',
        name: '',
        department: '',
        username: ''
      });
      loadUsers();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to add user');
    }
    
    setLoading(false);
  };

  const handleDeleteUser = async (type, id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      if (type === 'student') {
        await adminAPI.deleteStudent(id);
      } else if (type === 'faculty') {
        await adminAPI.deleteFaculty(id);
      }
      loadUsers();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to delete user');
    }
  };

  return (
    <div>
      <header className="header">
        <h1>Admin Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user.name}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="dashboard">
        {error && <div className="error">{error}</div>}
        
        <div className="admin-tabs">
          <button 
            className={`tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users
          </button>
          <button 
            className={`tab ${activeTab === 'meetings' ? 'active' : ''}`}
            onClick={() => setActiveTab('meetings')}
          >
            Meetings
          </button>
        </div>

        {activeTab === 'users' && (
          <div>
            <div style={{ marginBottom: '2rem' }}>
              <button 
                onClick={() => setShowAddForm(true)}
                className="btn"
              >
                Add User
              </button>
            </div>

            <div className="dashboard-grid">
              <div className="card">
                <h3>Students ({users.students.length})</h3>
                <div className="users-grid">
                  {users.students.map((student) => (
                    <div key={student.student_email} className="user-item">
                      <div>
                        <h4>{student.name}</h4>
                        <p>{student.student_email}</p>
                        <p>{student.department}</p>
                      </div>
                      <button 
                        onClick={() => handleDeleteUser('student', student.student_email)}
                        className="btn btn-small btn-danger"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3>Faculty ({users.faculty.length})</h3>
                <div className="users-grid">
                  {users.faculty.map((faculty) => (
                    <div key={faculty.faculty_id} className="user-item">
                      <div>
                        <h4>{faculty.name}</h4>
                        <p>{faculty.faculty_id}</p>
                        <p>{faculty.department}</p>
                        <p>Status: {faculty.availability_status}</p>
                      </div>
                      <button 
                        onClick={() => handleDeleteUser('faculty', faculty.faculty_id)}
                        className="btn btn-small btn-danger"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'meetings' && (
          <div className="card">
            <h3>All Meetings ({meetings.length})</h3>
            <div className="meeting-list">
              {meetings.map((meeting) => (
                <div key={meeting.meeting_id} className="meeting-item">
                  <h4>{meeting.topic}</h4>
                  <p><strong>Student:</strong> {meeting.Student?.name} ({meeting.student_email})</p>
                  <p><strong>Faculty:</strong> {meeting.Faculty?.name} ({meeting.faculty_id})</p>
                  <p><strong>Date:</strong> {new Date(meeting.meeting_datetime).toLocaleString()}</p>
                  <p><strong>Category:</strong> {meeting.category}</p>
                  <p><strong>Status:</strong> 
                    <span className={`status ${meeting.status.toLowerCase()}`}>
                      {meeting.status}
                    </span>
                  </p>
                  <p><strong>Created:</strong> {new Date(meeting.created_at).toLocaleString()}</p>
                </div>
              ))}
              {meetings.length === 0 && (
                <p>No meetings found</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddForm && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add User</h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="close-btn"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleAddUser}>
              <div className="form-group">
                <label>User Type</label>
                <select
                  value={addType}
                  onChange={(e) => setAddType(e.target.value)}
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty</option>
                </select>
              </div>
              
              {addType === 'student' && (
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={addForm.student_email}
                    onChange={(e) => setAddForm({
                      ...addForm,
                      student_email: e.target.value
                    })}
                    required
                  />
                </div>
              )}
              
              {addType === 'faculty' && (
                <div className="form-group">
                  <label>Faculty ID</label>
                  <input
                    type="text"
                    value={addForm.faculty_id}
                    onChange={(e) => setAddForm({
                      ...addForm,
                      faculty_id: e.target.value
                    })}
                    required
                  />
                </div>
              )}
              
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={addForm.password}
                  onChange={(e) => setAddForm({
                    ...addForm,
                    password: e.target.value
                  })}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={addForm.name}
                  onChange={(e) => setAddForm({
                    ...addForm,
                    name: e.target.value
                  })}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Department</label>
                <input
                  type="text"
                  value={addForm.department}
                  onChange={(e) => setAddForm({
                    ...addForm,
                    department: e.target.value
                  })}
                  required
                />
              </div>
              
              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Adding...' : 'Add User'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;