import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
};

export const studentAPI = {
  getProfile: () => api.get('/students/me'),
  getFaculty: () => api.get('/faculty'),
  createMeeting: (meeting) => api.post('/meetings', meeting),
  getMeetings: () => api.get('/meetings'),
  submitFeedback: (meetingId, feedback) => api.post(`/meetings/${meetingId}/feedback`, { feedback }),
};

export const facultyAPI = {
  getProfile: () => api.get('/faculty/me'),
  updateStatus: (status) => api.patch('/faculty/me/status', status),
  getInbox: () => api.get('/meetings/inbox'),
  actionMeeting: (meetingId, action) => api.patch(`/meetings/${meetingId}/action`, action),
};

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  addStudent: (student) => api.post('/admin/users/students', student),
  addFaculty: (faculty) => api.post('/admin/users/faculty', faculty),
  deleteStudent: (email) => api.delete(`/admin/users/students/${email}`),
  deleteFaculty: (id) => api.delete(`/admin/users/faculty/${id}`),
  getMeetings: () => api.get('/admin/meetings'),
};

export default api;