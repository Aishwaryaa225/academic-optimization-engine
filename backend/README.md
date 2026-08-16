# Backend API Server

The backend server for the Academic Optimization Engine provides RESTful APIs and real-time WebSocket connections for university management operations.

##  - Technology Stack

- **Node.js** - JavaScript runtime environment
- **Express.js** - Web framework for REST APIs
- **SQLite** - Database for data persistence
- **Socket.io** - Real-time bidirectional communication
- **JWT** - JSON Web Token authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **Morgan** - HTTP request logger

##  - Database Architecture

### SQLite Database
- **Database File**: `backend/data/academic_engine.db`
- **ORM**: Custom SQLite wrapper with promise-based queries
- **Tables**: users, courses, attendance, rooms, notifications, schedules

### Data Models
- **UserSQLite** - User authentication and profiles (admin, faculty, student roles)
- **CourseSQLite** - Course management with faculty assignments
- **AttendanceSQLite** - Attendance tracking with student/course relationships
- **RoomSQLite** - Room allocation and availability management
- **NotificationSQLite** - Real-time notification system

##  - API Endpoints

### Authentication (`/api/auth`)
- `POST /login` - User authentication with JWT tokens
- `GET /me` - Get current user profile
- `POST /register` - User registration (admin only)

### Students (`/api/students`)
- `GET /` - Get all students (admin/faculty only)
- `GET /:id` - Get student by ID
- `POST /` - Create new student (admin only)
- `PUT /:id` - Update student information
- `DELETE /:id` - Delete student (admin only)
- `GET /:id/attendance` - Get student attendance records
- `GET /:id/courses` - Get student enrolled courses

### Courses (`/api/courses`)
- `GET /` - Get all courses
- `GET /:id` - Get course by ID
- `POST /` - Create new course (admin/faculty only)
- `PUT /:id` - Update course information
- `DELETE /:id` - Delete course (admin only)

### Faculty (`/api/faculty`)
- `GET /` - Get all faculty members
- `GET /:id` - Get faculty by ID
- `POST /` - Create new faculty (admin only)
- `PUT /:id` - Update faculty information
- `DELETE /:id` - Delete faculty (admin only)

### Attendance (`/api/attendance`)
- `GET /` - Get attendance records
- `GET /:id` - Get attendance by ID
- `POST /` - Mark attendance (faculty only)
- `POST /mark` - Bulk attendance marking (faculty only)
- `GET /course/:courseId` - Get attendance by course
- `GET /student/:studentId` - Get attendance by student

### Rooms (`/api/rooms`)
- `GET /` - Get all rooms
- `GET /:id` - Get room by ID
- `GET /:id/schedule` - Get room schedule
- `POST /` - Create new room (admin only)
- `PUT /:id` - Update room information
- `DELETE /:id` - Delete room (admin only)

### Notifications (`/api/notifications`)
- `GET /` - Get user notifications
- `POST /` - Create notification (faculty/admin only)
- `PUT /:id/read` - Mark notification as read
- `DELETE /:id` - Delete notification
- `GET /unread/count` - Get unread notification count

### Schedules (`/api/schedules`)
- `GET /` - Get all schedules
- `GET /:id` - Get schedule by ID
- `POST /` - Create new schedule (admin only)
- `PUT /:id` - Update schedule
- `DELETE /:id` - Delete schedule (admin only)
- `GET /faculty/:facultyId` - Get faculty schedules
- `GET /student/:studentId` - Get student schedules

### Dashboard (`/api/dashboard`)
- `GET /stats` - Get dashboard statistics (role-based)

### Database Management (`/api/database`)
- `GET /status` - Get database connection status
- `GET /stats` - Get database statistics
- `POST /backup` - Create database backup
- `POST /restore` - Restore database from backup
- `DELETE /clear` - Clear all data (admin only)
- `GET /duplicates` - Find duplicate records
- `POST /duplicates/remove` - Remove duplicate records

### Health Check (`/api/health`)
- `GET /` - Server health check

##  - Authentication & Security

### JWT Authentication
- **Token Generation**: Secure JWT tokens on successful login
- **Token Validation**: Middleware for protected routes
- **Role-based Access**: Admin, Faculty, and Student roles with different permissions

### Security Features
- **Password Hashing**: bcryptjs for secure password storage
- **CORS Configuration**: Cross-origin request security
- **Input Validation**: Sanitize all user inputs
- **Rate Limiting**: Prevent abuse and attacks
- **Error Handling**: Secure error responses

##  - Real-time Features

### Socket.io Events
- **Connection Events**: User connect/disconnect handling
- **Attendance Updates**: Real-time attendance marking notifications
- **Notification Broadcasting**: Instant notification delivery
- **Room Status Updates**: Live room availability changes

### Event Types
- `attendance_marked` - When attendance is marked
- `notification_sent` - When new notification is created
- `room_updated` - When room status changes
- `user_connected` - When user joins the platform

##  - Configuration

### Environment Variables (.env)
```env
NODE_ENV=development
PORT=5000
JWT_SECRET=your-jwt-secret-key
DB_PATH=./data/academic_engine.db
```

### Database Configuration
- **SQLite Database**: Local file-based database
- **Connection**: Automatic connection on server start
- **Migrations**: Automatic table creation on first run
- **Backup**: JSON-based backup system

##  - Error Handling

### Error Types
- **Validation Errors**: 400 Bad Request
- **Authentication Errors**: 401 Unauthorized
- **Authorization Errors**: 403 Forbidden
- **Not Found Errors**: 404 Not Found
- **Server Errors**: 500 Internal Server Error

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information"
}
```

##  - Logging

### Log Levels
- **INFO**: General application information
- **ERROR**: Error messages and stack traces
- **WARN**: Warning messages
- **DEBUG**: Debug information (development only)

### Log Files
- **Application Logs**: `backend/logs/app.log`
- **Error Logs**: `backend/logs/error.log`
- **Access Logs**: Morgan HTTP request logging

##  - Development Setup

### Prerequisites
- Node.js v16 or higher
- npm or yarn package manager

### Installation
```bash
cd backend
npm install
```

### Environment Setup
```bash
cp .env.example .env
# Edit .env with your configuration
```

### Running the Server
```bash
# Development mode with hot reload
npm run dev

# Production mode
npm start
```

### Database Seeding
```bash
npm run seed
```

##  - API Documentation

### Request Format
- **Content-Type**: `application/json`
- **Authentication**: `Bearer <JWT_TOKEN>` for protected routes
- **Method**: Standard HTTP methods (GET, POST, PUT, DELETE)

### Response Format
```json
{
  "success": true,
  "data": { ... },
  "message": "Success message"
}
```

### Pagination
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100
  }
}
```

##  - Recent Updates & Fixes (April 2026)

### Fixed Issues
- **Route Handler Errors**: Resolved undefined callback functions in all route files
- **Missing Controllers**: Created facultyController.js, notificationController.js, scheduleController.js
- **Middleware Fixes**: Updated all routes to use correct `protect` middleware
- **SQLite Integration**: Updated database utilities for SQLite compatibility
- **Port Management**: Resolved EADDRINUSE conflicts

### New Features
- **Database Management**: Added backup/restore functionality
- **Duplicate Detection**: Implemented duplicate record detection and removal
- **Health Checks**: Added comprehensive health check endpoints
- **Enhanced Logging**: Improved error logging and monitoring

### Performance Improvements
- **Database Optimization**: Optimized SQLite queries and indexes
- **Error Handling**: Improved error response consistency
- **Security**: Enhanced authentication and authorization
- **Real-time Updates**: Optimized Socket.io event handling

##  - Troubleshooting

### Common Issues
1. **Port 5000 in use**: Kill existing Node.js processes
2. **Database connection errors**: Check SQLite file permissions
3. **JWT token errors**: Verify JWT_SECRET in environment
4. **CORS errors**: Check frontend origin configuration

### Debug Commands
```bash
# Check running processes on port 5000
netstat -ano | findstr :5000

# Kill process on port 5000
taskkill /F /PID <process_id>

# Check database file
ls -la data/academic_engine.db
```

##  - Deployment

### Production Setup
1. **Environment Variables**: Set production values
2. **Database**: Ensure SQLite file is accessible
3. **Process Manager**: Use PM2 or similar for process management
4. **Reverse Proxy**: Configure Nginx or Apache
5. **SSL**: Configure HTTPS certificates

### Docker Support
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

---

*Backend API Server - Academic Optimization Engine*
