# Faculty Bridge

A responsive web app for faculty-student meeting management with real-time features.

## Prerequisites

- Docker and Docker Compose
- Git

## Quick Start

### Option 1: Using Scripts (Recommended)
```bash
# Windows (double-click or run in cmd)
run.bat

# Linux/macOS
chmod +x start.sh
./start.sh
```

### Option 2: Manual Commands
```bash
git clone <repo-url>
cd Faculty_project
docker-compose up --build
```

### Verify Deployment
```bash
npm run verify
```

Access the application at http://localhost:3000

## Test Accounts

### Students
- alice@example.edu / Student@123
- bob@example.edu / Student@123  
- carol@example.edu / Student@123

### Faculty
- f001 / Faculty@123 (Dr. Sharma, Computer Science)
- f002 / Faculty@123 (Dr. Johnson, Mathematics)
- f003 / Faculty@123 (Dr. Wilson, Physics)

### Admin
- admin / Admin@123

## Environment Variables

Copy `.env.example` to `.env` and configure:

- `NODE_ENV` - development|production
- `PORT` - Backend port (default: 4000)
- `JWT_SECRET` - Secret for JWT tokens
- `DB_HOST` - Database host (use 'db' for docker-compose)
- `DB_PORT` - Database port (default: 5432)
- `DB_USER` - Database username
- `DB_PASSWORD` - Database password
- `DB_NAME` - Database name
- `FRONTEND_URL` - Frontend URL for CORS

## Production Build

```bash
docker-compose -f docker-compose.prod.yml up --build -d
```

## API Testing

### Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usernameOrEmail":"alice@example.edu","password":"Student@123"}'
```

### List Faculty
```bash
curl -H "Authorization: Bearer <TOKEN>" http://localhost:4000/api/faculty
```

### Create Meeting
```bash
curl -X POST http://localhost:4000/api/meetings \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"faculty_id":"f001","meeting_datetime":"2025-11-10T14:00:00Z","topic":"Doubt in assignment","category":"Doubt"}'
```

### Faculty Status Update
```bash
curl -X PATCH http://localhost:4000/api/faculty/me/status \
  -H "Authorization: Bearer <FACULTY_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"availability_status":"Busy","current_location":"Room 101"}'
```

### View Meetings
```bash
curl -H "Authorization: Bearer <TOKEN>" http://localhost:4000/api/meetings
```

## AWS EC2 Deployment

See `deploy.md` for detailed deployment instructions.

## API Documentation

- OpenAPI spec: `docs/api-spec.yaml`
- Postman collection: `docs/Faculty-Bridge.postman_collection.json`

## Architecture

- **Frontend**: React.js served by Nginx
- **Backend**: Node.js/Express with Socket.IO
- **Database**: PostgreSQL
- **Authentication**: JWT + bcrypt
- **Real-time**: Socket.IO for live updates