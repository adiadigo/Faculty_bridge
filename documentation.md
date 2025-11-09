# Faculty Bridge - Complete Technical Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Technology Stack](#architecture--technology-stack)
3. [System Flow & User Journey](#system-flow--user-journey)
4. [Database Design](#database-design)
5. [API Architecture](#api-architecture)
6. [Real-time Communication](#real-time-communication)
7. [Authentication & Security](#authentication--security)
8. [Frontend Architecture](#frontend-architecture)
9. [Backend Architecture](#backend-architecture)
10. [DevOps & Deployment](#devops--deployment)
11. [Testing Strategy](#testing-strategy)
12. [Performance Considerations](#performance-considerations)

## Project Overview

Faculty Bridge is a comprehensive web application designed to streamline meeting management between students and faculty members in educational institutions. The system provides real-time notifications, role-based access control, and a responsive interface that works across desktop and mobile devices.

### Core Features
- **Multi-role Authentication**: Students, Faculty, and Administrators
- **Real-time Meeting Management**: Request, approve, reject, reschedule meetings
- **Live Status Updates**: Faculty availability and location tracking
- **Instant Notifications**: Socket.IO-powered real-time updates
- **Administrative Dashboard**: User and meeting management
- **Responsive Design**: Mobile-first approach with desktop optimization

### Business Value
- Reduces administrative overhead in scheduling meetings
- Improves communication between students and faculty
- Provides transparency in faculty availability
- Enables efficient resource allocation
- Maintains audit trail of all interactions

## Architecture & Technology Stack

### High-Level Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Database      │
│   (React.js)    │◄──►│ (Node.js/Express│◄──►│  (PostgreSQL)   │
│   Nginx Proxy   │    │   Socket.IO)    │    │   Sequelize     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Docker        │
                    │   Containers    │
                    └─────────────────┘
```

### Technology Stack

#### Frontend Technologies
- **React.js 18.2.0**: Modern JavaScript library for building user interfaces
- **React Router DOM 6.14.2**: Client-side routing for single-page application
- **Socket.IO Client 4.7.2**: Real-time bidirectional event-based communication
- **Axios 1.4.0**: Promise-based HTTP client for API requests
- **CSS3**: Custom responsive styling with flexbox and grid
- **Nginx**: Production web server and reverse proxy

#### Backend Technologies
- **Node.js 18+**: JavaScript runtime environment
- **Express.js 4.18.2**: Fast, unopinionated web framework
- **Socket.IO 4.7.2**: Real-time communication library
- **Sequelize 6.32.1**: Promise-based ORM for PostgreSQL
- **JWT (jsonwebtoken 9.0.2)**: Stateless authentication tokens
- **bcrypt 5.1.0**: Password hashing and salting
- **CORS 2.8.5**: Cross-Origin Resource Sharing middleware
- **Helmet 7.0.0**: Security middleware for HTTP headers
- **Morgan 1.10.0**: HTTP request logger middleware
- **Express Rate Limit 6.8.1**: Rate limiting middleware

#### Database Technologies
- **PostgreSQL 15**: Advanced open-source relational database
- **Sequelize CLI**: Database migration and seeding tool
- **pg 8.11.3**: PostgreSQL client for Node.js

#### DevOps & Infrastructure
- **Docker**: Containerization platform
- **Docker Compose**: Multi-container application orchestration
- **Alpine Linux**: Lightweight container base images
- **AWS EC2**: Cloud deployment platform
- **Nginx**: Reverse proxy and load balancer

#### Development & Testing
- **Jest 29.6.2**: JavaScript testing framework
- **Supertest 6.3.3**: HTTP assertion library
- **Nodemon 3.0.1**: Development server with auto-restart
- **ESLint**: Code linting and style enforcement

## System Flow & User Journey

### Student Journey
```
1. Login → 2. View Faculty List → 3. Check Availability → 4. Request Meeting
                    ↓
8. Receive Notification ← 7. Faculty Action ← 6. Faculty Reviews ← 5. Request Sent
                    ↓
9. View Updated Status → 10. Attend Meeting → 11. Provide Feedback
```

### Faculty Journey
```
1. Login → 2. Update Status/Location → 3. Receive Meeting Request
                    ↓
4. Review Request Details → 5. Accept/Reject/Reschedule → 6. Student Notified
                    ↓
7. Conduct Meeting → 8. Mark Complete → 9. View Feedback
```

### Admin Journey
```
1. Login → 2. View Dashboard → 3. Manage Users → 4. Monitor Meetings
                    ↓
5. Add/Remove Users → 6. View Analytics → 7. System Maintenance
```

### Real-time Event Flow
```
Student Action → Backend Processing → Database Update → Socket.IO Broadcast → Faculty Notification
Faculty Action → Backend Processing → Database Update → Socket.IO Broadcast → Student Notification
Status Update → Backend Processing → Database Update → Socket.IO Broadcast → All Students Update
```

## Database Design

### Entity Relationship Diagram
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│    Students     │    │    Meetings     │    │    Faculty      │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ student_email PK│◄──►│ meeting_id PK   │◄──►│ faculty_id PK   │
│ password_hash   │    │ student_email FK│    │ password_hash   │
│ name            │    │ faculty_id FK   │    │ name            │
│ department      │    │ meeting_datetime│    │ department      │
└─────────────────┘    │ topic           │    │ current_location│
                       │ category        │    │ availability_st │
┌─────────────────┐    │ status          │    └─────────────────┘
│     Admins      │    │ feedback        │
├─────────────────┤    │ created_at      │
│ admin_id PK     │    └─────────────────┘
│ username        │
│ password_hash   │
└─────────────────┘
```

### Table Specifications

#### Students Table
- **Primary Key**: `student_email` (TEXT)
- **Fields**: 
  - `password_hash` (TEXT, NOT NULL) - bcrypt hashed password
  - `name` (TEXT, NOT NULL) - Full name
  - `department` (TEXT, NULLABLE) - Academic department
- **Indexes**: Primary key on email for fast lookups
- **Constraints**: Email validation, unique email addresses

#### Faculty Table
- **Primary Key**: `faculty_id` (TEXT)
- **Fields**:
  - `password_hash` (TEXT, NOT NULL) - bcrypt hashed password
  - `name` (TEXT, NOT NULL) - Full name
  - `department` (TEXT, NOT NULL) - Academic department
  - `current_location` (TEXT, NULLABLE) - Physical location
  - `availability_status` (TEXT, DEFAULT 'Available') - Current status
- **Indexes**: Primary key on faculty_id
- **Constraints**: Status enum validation

#### Meetings Table
- **Primary Key**: `meeting_id` (SERIAL)
- **Foreign Keys**:
  - `student_email` → `students.student_email` (CASCADE)
  - `faculty_id` → `faculty.faculty_id` (CASCADE)
- **Fields**:
  - `meeting_datetime` (TIMESTAMP, NOT NULL) - Scheduled time
  - `topic` (TEXT, NOT NULL) - Meeting subject
  - `category` (TEXT, NOT NULL) - Meeting type
  - `status` (TEXT, DEFAULT 'Pending') - Current status
  - `feedback` (TEXT, NULLABLE) - Post-meeting feedback
  - `created_at` (TIMESTAMP, DEFAULT NOW) - Creation timestamp
- **Indexes**: Composite indexes on student_email, faculty_id, status
- **Constraints**: Status enum, future datetime validation

#### Admins Table
- **Primary Key**: `admin_id` (SERIAL)
- **Fields**:
  - `username` (TEXT, UNIQUE, NOT NULL) - Login username
  - `password_hash` (TEXT, NOT NULL) - bcrypt hashed password
- **Indexes**: Unique index on username
- **Constraints**: Username uniqueness

### Data Relationships
- **One-to-Many**: Student → Meetings, Faculty → Meetings
- **Many-to-One**: Meetings → Student, Meetings → Faculty
- **Cascade Deletes**: Removing users deletes their meetings
- **Referential Integrity**: Foreign key constraints enforced

## API Architecture

### RESTful API Design

#### Authentication Endpoints
```
POST /api/auth/login
├── Body: { usernameOrEmail, password }
├── Returns: { token, role, user }
├── Status: 200 (Success), 401 (Invalid), 400 (Bad Request)
└── Security: Rate limited, input validation
```

#### Student Endpoints
```
GET /api/students/me
├── Auth: JWT Required (Student role)
├── Returns: Student profile data
└── Status: 200 (Success), 401 (Unauthorized), 404 (Not Found)

GET /api/faculty
├── Auth: JWT Required (Student role)
├── Returns: Array of faculty with availability
└── Status: 200 (Success), 401 (Unauthorized)

POST /api/meetings
├── Auth: JWT Required (Student role)
├── Body: { faculty_id, meeting_datetime, topic, category }
├── Returns: Created meeting object
├── Side Effect: Socket.IO notification to faculty
└── Status: 201 (Created), 400 (Bad Request), 404 (Faculty Not Found)

GET /api/meetings
├── Auth: JWT Required (Student role)
├── Returns: Student's meetings with faculty details
└── Status: 200 (Success), 401 (Unauthorized)

POST /api/meetings/:id/feedback
├── Auth: JWT Required (Student role)
├── Body: { feedback }
├── Returns: Success message
└── Status: 200 (Success), 404 (Meeting Not Found)
```

#### Faculty Endpoints
```
GET /api/faculty/me
├── Auth: JWT Required (Faculty role)
├── Returns: Faculty profile with status
└── Status: 200 (Success), 401 (Unauthorized), 404 (Not Found)

PATCH /api/faculty/me/status
├── Auth: JWT Required (Faculty role)
├── Body: { availability_status?, current_location? }
├── Returns: Updated faculty profile
├── Side Effect: Socket.IO broadcast to all students
└── Status: 200 (Success), 400 (Bad Request), 404 (Not Found)

GET /api/meetings/inbox
├── Auth: JWT Required (Faculty role)
├── Returns: Pending meeting requests with student details
└── Status: 200 (Success), 401 (Unauthorized)

PATCH /api/meetings/:id/action
├── Auth: JWT Required (Faculty role)
├── Body: { action: 'accept'|'reject'|'reschedule', new_datetime? }
├── Returns: Updated meeting object
├── Side Effect: Socket.IO notification to student
└── Status: 200 (Success), 400 (Bad Request), 404 (Not Found)
```

#### Admin Endpoints
```
GET /api/admin/users
├── Auth: JWT Required (Admin role)
├── Returns: { students[], faculty[], admins[] }
└── Status: 200 (Success), 401 (Unauthorized), 403 (Forbidden)

POST /api/admin/users/students
├── Auth: JWT Required (Admin role)
├── Body: { student_email, password, name, department? }
├── Returns: Created student object
└── Status: 201 (Created), 400 (Bad Request), 409 (Conflict)

POST /api/admin/users/faculty
├── Auth: JWT Required (Admin role)
├── Body: { faculty_id, password, name, department }
├── Returns: Created faculty object
└── Status: 201 (Created), 400 (Bad Request), 409 (Conflict)

DELETE /api/admin/users/students/:email
├── Auth: JWT Required (Admin role)
├── Returns: Success message
├── Side Effect: Cascades to delete meetings
└── Status: 200 (Success), 404 (Not Found), 403 (Forbidden)

DELETE /api/admin/users/faculty/:id
├── Auth: JWT Required (Admin role)
├── Returns: Success message
├── Side Effect: Cascades to delete meetings
└── Status: 200 (Success), 404 (Not Found), 403 (Forbidden)

GET /api/admin/meetings
├── Auth: JWT Required (Admin role)
├── Returns: All meetings with user details
└── Status: 200 (Success), 401 (Unauthorized), 403 (Forbidden)
```

#### Utility Endpoints
```
GET /health
├── Auth: None required
├── Returns: { status: 'OK', timestamp }
└── Status: 200 (Always)
```

### API Security Features
- **JWT Authentication**: Stateless token-based auth with 24h expiry
- **Role-based Authorization**: Middleware enforces role permissions
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: Comprehensive request body validation
- **CORS Protection**: Configured for specific frontend origins
- **Security Headers**: Helmet.js for HTTP security headers
- **Password Hashing**: bcrypt with salt rounds of 10

## Real-time Communication

### Socket.IO Architecture

#### Connection Management
```javascript
// Client Connection Flow
1. Client connects with JWT token in auth handshake
2. Server validates token and extracts user info
3. User joins role-specific room: `${role}_${userId}`
4. Connection established for bidirectional communication
```

#### Event Types & Flow

##### New Meeting Request
```
Student creates meeting
       ↓
Backend validates and saves
       ↓
Emit 'new_meeting' to faculty room
       ↓
Faculty receives real-time notification
```

##### Meeting Status Update
```
Faculty accepts/rejects/reschedules
       ↓
Backend updates meeting status
       ↓
Emit 'meeting_update' to student room
       ↓
Student receives real-time notification
```

##### Faculty Status Broadcast
```
Faculty updates availability/location
       ↓
Backend saves new status
       ↓
Emit 'faculty_status_update' to all students
       ↓
All connected students see live updates
```

#### Socket.IO Implementation Details

##### Server-side Events
```javascript
io.on('connection', (socket) => {
  const { userId, role } = socket.user;
  
  // Join user-specific room
  socket.join(`${role}_${userId}`);
  
  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`${role} ${userId} disconnected`);
  });
});

// Emit to specific user
io.to(`faculty_${facultyId}`).emit('new_meeting', meetingData);

// Broadcast to all students
io.emit('faculty_status_update', facultyData);
```

##### Client-side Events
```javascript
// Connection with authentication
const socket = io(SOCKET_URL, {
  auth: { token: localStorage.getItem('token') }
});

// Event listeners
socket.on('new_meeting', (data) => {
  // Handle new meeting notification
});

socket.on('meeting_update', (data) => {
  // Handle meeting status change
});

socket.on('faculty_status_update', (data) => {
  // Update faculty list in real-time
});
```

### Real-time Features Benefits
- **Instant Notifications**: No page refresh needed
- **Live Status Updates**: Faculty availability changes immediately
- **Better User Experience**: Immediate feedback on actions
- **Reduced Server Load**: No polling required
- **Scalable Architecture**: Room-based messaging

## Authentication & Security

### JWT Authentication Flow
```
1. User Login Request
   ├── Validate credentials against database
   ├── Hash comparison using bcrypt
   └── Generate JWT token with user info

2. Token Structure
   ├── Header: { alg: 'HS256', typ: 'JWT' }
   ├── Payload: { userId, role, iat, exp }
   └── Signature: HMACSHA256(base64UrlEncode(header) + "." + base64UrlEncode(payload), secret)

3. Request Authentication
   ├── Extract token from Authorization header
   ├── Verify signature and expiration
   ├── Attach user info to request object
   └── Proceed to route handler
```

### Password Security
- **Hashing Algorithm**: bcrypt with salt rounds of 10
- **Salt Generation**: Automatic per-password unique salts
- **Hash Storage**: Only hashed passwords stored in database
- **Validation**: Constant-time comparison to prevent timing attacks

### Authorization Middleware
```javascript
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};
```

### Security Headers (Helmet.js)
- **X-Frame-Options**: Prevents clickjacking attacks
- **X-XSS-Protection**: Enables XSS filtering
- **X-Content-Type-Options**: Prevents MIME type sniffing
- **Referrer-Policy**: Controls referrer information
- **Content-Security-Policy**: Prevents code injection

### CORS Configuration
- **Origin Whitelist**: Only allowed frontend URLs
- **Credentials**: Supports cookies and auth headers
- **Methods**: Restricted to necessary HTTP methods
- **Headers**: Controlled allowed headers

### Rate Limiting
- **Window**: 15 minutes
- **Limit**: 100 requests per IP
- **Storage**: In-memory (suitable for single instance)
- **Headers**: Rate limit info in response headers

## Frontend Architecture

### React Application Structure
```
src/
├── components/          # Reusable UI components
├── pages/              # Route-level components
│   ├── Login.js        # Authentication page
│   ├── StudentDashboard.js
│   ├── FacultyDashboard.js
│   └── AdminDashboard.js
├── hooks/              # Custom React hooks
│   ├── useAuth.js      # Authentication state management
│   └── useSocket.js    # Socket.IO integration
├── services/           # API communication layer
│   └── api.js          # Axios configuration and endpoints
├── App.js              # Main application component
├── App.css             # Global styles
└── index.js            # Application entry point
```

### State Management Strategy

#### Authentication State (useAuth Hook)
```javascript
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Login function
  const login = async (credentials) => {
    const response = await authAPI.login(credentials);
    const { token, user } = response.data;
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

#### Real-time State (useSocket Hook)
```javascript
export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const newSocket = io(SOCKET_URL, {
        auth: { token: localStorage.getItem('token') }
      });

      // Event listeners
      newSocket.on('new_meeting', (meeting) => {
        setNotifications(prev => [...prev, {
          type: 'new_meeting',
          message: `New meeting request from ${meeting.student_email}`,
          data: meeting
        }]);
      });

      setSocket(newSocket);
      return () => newSocket.close();
    }
  }, [user]);
};
```

### Component Architecture

#### Protected Routes
```javascript
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}
```

#### API Service Layer
```javascript
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for auth errors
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
```

### Responsive Design Strategy
- **Mobile-First Approach**: Base styles for mobile, enhanced for desktop
- **Flexbox & Grid**: Modern CSS layout techniques
- **Breakpoints**: 768px for tablet, 1024px for desktop
- **Touch-Friendly**: Adequate button sizes and spacing
- **Progressive Enhancement**: Core functionality works without JavaScript

### Performance Optimizations
- **Code Splitting**: Route-based lazy loading
- **Memoization**: React.memo for expensive components
- **Efficient Re-renders**: Proper dependency arrays in hooks
- **Bundle Optimization**: Production build minification
- **Asset Optimization**: Compressed images and fonts

## Backend Architecture

### Express.js Application Structure
```
backend/
├── config/             # Configuration files
│   └── database.js     # Database connection config
├── middleware/         # Custom middleware
│   └── auth.js         # Authentication & authorization
├── models/             # Sequelize models
│   ├── index.js        # Model associations
│   ├── student.js      # Student model
│   ├── faculty.js      # Faculty model
│   ├── meeting.js      # Meeting model
│   └── admin.js        # Admin model
├── routes/             # API route handlers
│   ├── auth.js         # Authentication routes
│   ├── students.js     # Student-specific routes
│   ├── faculty.js      # Faculty-specific routes
│   └── admin.js        # Admin-specific routes
├── migrations/         # Database migrations
├── seeders/           # Database seed data
├── tests/             # Test files
├── server.js          # Main application file
├── wait-for-db.js     # Database connection utility
└── healthcheck.js     # Docker health check
```

### Middleware Stack
```javascript
// Security middleware
app.use(helmet());                    // Security headers
app.use(cors({ origin: FRONTEND_URL })); // CORS protection
app.use(rateLimit({ max: 100 }));     // Rate limiting

// Parsing middleware
app.use(express.json());              // JSON body parser
app.use(morgan('combined'));          // Request logging

// Custom middleware
app.use('/api/students', authenticateToken, requireRole(['student']));
app.use('/api/faculty', authenticateToken, requireRole(['faculty']));
app.use('/api/admin', authenticateToken, requireRole(['admin']));
```

### Database Layer (Sequelize ORM)

#### Model Definitions
```javascript
// Student Model
const Student = sequelize.define('Student', {
  student_email: {
    type: DataTypes.TEXT,
    primaryKey: true,
    validate: { isEmail: true }
  },
  password_hash: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  name: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  department: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});
```

#### Associations
```javascript
// One-to-Many relationships
Student.hasMany(Meeting, { foreignKey: 'student_email' });
Faculty.hasMany(Meeting, { foreignKey: 'faculty_id' });

// Many-to-One relationships
Meeting.belongsTo(Student, { foreignKey: 'student_email' });
Meeting.belongsTo(Faculty, { foreignKey: 'faculty_id' });
```

#### Migration System
```javascript
// Migration example
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('students', {
      student_email: {
        type: Sequelize.TEXT,
        primaryKey: true,
        allowNull: false
      },
      // ... other fields
    });
  },
  
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('students');
  }
};
```

### Error Handling Strategy
```javascript
// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Validation error',
      details: err.errors.map(e => e.message)
    });
  }
  
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  // Default error
  res.status(500).json({ error: 'Internal server error' });
});
```

### Socket.IO Integration
```javascript
// Socket.IO setup with Express
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST"]
  }
});

// Authentication middleware for sockets
io.use(authenticateSocket);

// Make io available to routes
app.set('io', io);

// Usage in routes
const io = req.app.get('io');
io.to(`faculty_${faculty_id}`).emit('new_meeting', meetingData);
```

## DevOps & Deployment

### Docker Architecture

#### Multi-Stage Frontend Build
```dockerfile
# Build stage
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Backend Container
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --only=production
COPY . .

# Security: Non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
RUN chown -R nodejs:nodejs /app
USER nodejs

EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js
CMD ["npm", "start"]
```

### Docker Compose Orchestration
```yaml
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: faculty_bridge
      POSTGRES_USER: faculty_user
      POSTGRES_PASSWORD: faculty_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U faculty_user -d faculty_bridge"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build: ./backend
    ports:
      - "4000:4000"
    depends_on:
      db:
        condition: service_healthy
    environment:
      NODE_ENV: development
      DB_HOST: db
      # ... other env vars

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
```

### Production Deployment Strategy

#### AWS EC2 Deployment
1. **Instance Setup**
   - Ubuntu 22.04 LTS
   - t2.micro (minimum) to t2.small (recommended)
   - Security groups: SSH (22), HTTP (80), HTTPS (443), API (4000)

2. **Docker Installation**
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker ubuntu
   ```

3. **Application Deployment**
   ```bash
   git clone <repository>
   cd Faculty_project
   docker-compose -f docker-compose.prod.yml up -d --build
   ```

#### Environment Configuration
```bash
# Production environment variables
NODE_ENV=production
JWT_SECRET=<secure-random-string>
DB_PASSWORD=<secure-database-password>
FRONTEND_URL=https://yourdomain.com
```

#### Nginx Reverse Proxy (Production)
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # API
    location /api/ {
        proxy_pass http://localhost:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Socket.IO
    location /socket.io/ {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

### Monitoring & Maintenance

#### Health Checks
```javascript
// Backend health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});
```

#### Database Backup Strategy
```bash
# Automated backup script
docker-compose exec db pg_dump -U faculty_user faculty_bridge > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore from backup
docker-compose exec -T db psql -U faculty_user faculty_bridge < backup_file.sql
```

#### Log Management
```bash
# View application logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Log rotation (production)
docker-compose logs --tail=1000 backend > backend.log
```

## Testing Strategy

### Backend Testing

#### Unit Tests (Jest + Supertest)
```javascript
describe('Authentication', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
    // Run seeders
  });

  it('should login student with valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        usernameOrEmail: 'alice@example.edu',
        password: 'Student@123'
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
    expect(response.body.role).toBe('student');
  });
});
```

#### Integration Tests
```javascript
describe('Meeting Management', () => {
  let studentToken, facultyToken;

  beforeEach(async () => {
    // Setup test data and tokens
  });

  it('should create meeting and notify faculty', async () => {
    const response = await request(app)
      .post('/api/meetings')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        faculty_id: 'f001',
        meeting_datetime: '2025-11-10T14:00:00Z',
        topic: 'Test Meeting',
        category: 'Test'
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('meeting_id');
  });
});
```

### Frontend Testing Strategy
- **Component Testing**: React Testing Library for UI components
- **Hook Testing**: Custom hooks with React Hooks Testing Library
- **Integration Testing**: End-to-end user flows
- **Socket Testing**: Mock Socket.IO for real-time features

### API Testing Tools
- **Postman Collection**: Complete API endpoint testing
- **curl Scripts**: Command-line API validation
- **Socket.IO Test Script**: Real-time functionality validation

### Test Data Management
```javascript
// Seed data for testing
const testData = {
  students: [
    {
      student_email: 'test@example.edu',
      password_hash: await bcrypt.hash('Test@123', 10),
      name: 'Test Student',
      department: 'Computer Science'
    }
  ],
  faculty: [
    {
      faculty_id: 'test001',
      password_hash: await bcrypt.hash('Test@123', 10),
      name: 'Test Faculty',
      department: 'Computer Science'
    }
  ]
};
```

## Performance Considerations

### Database Optimization
- **Indexing Strategy**: Primary keys, foreign keys, and query-specific indexes
- **Connection Pooling**: Sequelize connection pool configuration
- **Query Optimization**: Eager loading for related data
- **Pagination**: Limit large result sets

### Backend Performance
- **Caching Strategy**: In-memory caching for frequently accessed data
- **Rate Limiting**: Prevent abuse and ensure fair usage
- **Compression**: Gzip compression for API responses
- **Connection Management**: Keep-alive connections

### Frontend Performance
- **Code Splitting**: Route-based lazy loading
- **Bundle Optimization**: Webpack optimization for production
- **Asset Optimization**: Image compression and CDN usage
- **Caching**: Browser caching for static assets

### Real-time Performance
- **Room Management**: Efficient Socket.IO room organization
- **Event Throttling**: Prevent excessive real-time updates
- **Connection Management**: Graceful handling of disconnections
- **Scalability**: Horizontal scaling considerations

### Monitoring Metrics
- **Response Times**: API endpoint performance
- **Database Queries**: Query execution time and frequency
- **Memory Usage**: Application memory consumption
- **Connection Counts**: Active database and socket connections
- **Error Rates**: Application error frequency and types

### Scalability Considerations
- **Horizontal Scaling**: Load balancer configuration
- **Database Scaling**: Read replicas and connection pooling
- **Caching Layer**: Redis for session management and caching
- **CDN Integration**: Static asset delivery optimization
- **Microservices**: Future architectural evolution path

---

## Conclusion

Faculty Bridge represents a modern, scalable solution for educational institution meeting management. The architecture leverages industry-standard technologies and best practices to deliver a robust, secure, and user-friendly application. The comprehensive documentation above provides the foundation for understanding, maintaining, and extending the system as requirements evolve.

### Key Strengths
- **Modern Technology Stack**: Latest versions of proven technologies
- **Security-First Design**: Comprehensive security measures throughout
- **Real-time Capabilities**: Instant updates enhance user experience
- **Scalable Architecture**: Designed for growth and expansion
- **Production-Ready**: Complete deployment and monitoring strategy
- **Comprehensive Testing**: Multiple testing layers ensure reliability

### Future Enhancement Opportunities
- **Microservices Migration**: Break monolith into smaller services
- **Advanced Analytics**: Meeting patterns and usage statistics
- **Mobile Applications**: Native iOS and Android apps
- **Integration APIs**: Connect with existing institutional systems
- **AI/ML Features**: Smart scheduling and recommendation engine
- **Advanced Notifications**: Email, SMS, and push notifications