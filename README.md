# Academic Optimization Engine

A comprehensive university management platform with role-based access control, AI-powered attendance risk prediction, automated timetable generation, substitute faculty finder, room utilisation heatmap, parent portal, and real-time notifications.

**Built with:** React 18 · Node.js · Express · SQLite · Socket.io · Tailwind CSS

## Overview

The Academic Optimization Engine is a unified web-based academic management platform that integrates attendance tracking, AI risk prediction, timetable generation, room management, and real-time notifications into a single system with role-based access for Administrators, Faculty, Students, and Parents.

## Modules

| # | Module | Description |
|---|---|---|
| 1 | Authentication | JWT login/register, bcrypt passwords, role-based permissions, brute-force detection |
| 2 | Dashboard | Role-adaptive feature grid, live risk banner for students, real-time stats |
| 3 | Attendance Tracking | Bulk marking, per-student status, student self-view, delete records |
| 4 | Attendance Risk AI | 5-level classification, shortage calculator, per-course recommendations |
| 5 | Course Management | CRUD for courses, faculty assignment, schedule picker |
| 6 | Timetable Generator | Conflict-free auto-generation, save/load, cancel/restore classes |
| 7 | Substitute Finder | Ranked by department + availability, workload tab |
| 8 | Room Heatmap | Heatmap / Grid / Summary views, per-room slot detail |
| 9 | Room Management | CRUD for rooms, capacity, type, equipment |
| 10 | Faculty Management | CRUD for faculty, department filter |
| 11 | Student Management | CRUD for students, risk link, department/semester filters |
| 12 | Schedule Page | Live timetable from database, weekly grid view |
| 13 | Notifications | Role-based delivery, read/unread, auto-generated on key events |
| 14 | Parent Portal | Child attendance, risk overview, link/unlink child, admin manage links |
| 15 | Database Management | Browse all tables, stats, backup, download DB file |
| 16 | Audit Trail | Full log of every data change, searchable, admin-only |

### Auto-Generated Notifications (triggered automatically)

| Trigger | Recipients |
|---|---|
| Attendance marked absent | Student + linked parents |
| Attendance marked late | Student + linked parents |
| Attendance present | Student only |
| Attendance drops to critical/high risk | Student + linked parents (deduped 24h) |
| Class cancelled in timetable | All enrolled students + their parents |
| New timetable published | All students + all faculty |
| Course updated/deleted | All enrolled students |
| Substitute assigned | Substitute faculty + enrolled students + parents |
| Parent links a child | Student notified |
| Admin links parent to student | Parent notified |
| New student registered | Welcome notification to student |
| New faculty registered | Welcome notification to faculty |
| 3 failed login attempts on an account | All admins notified |
| 5+ failed login attempts (brute force) | All admins notified (escalated) |

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Tailwind CSS, Lucide Icons |
| Backend | Node.js, Express.js, Socket.io |
| Database | SQLite (via sqlite3) |
| Authentication | JWT (jsonwebtoken), bcryptjs |
| Real-time | Socket.io |
| Fonts | Inter (Google Fonts) |

---

## Getting Started

### Prerequisites
- Node.js v18 or higher
- npm

### 1. Install Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Start Backend
```bash
cd backend
node server.js
```
The database auto-seeds on first run. Backend runs on **http://localhost:5000**

### 3. Start Frontend (new terminal)
```bash
cd frontend
npm start
```
Frontend runs on **http://localhost:3000**

## Project Structure

```
academic-optimization-engine/
├── backend/
│   ├── config/
│   │   ├── sqlite.js          # DB connection + all table schemas
│   │   ├── db.js              # Legacy shim (MongoDB removed)
│   │   └── security.js
│   ├── controllers/           # Route handlers for all modules
│   ├── middleware/
│   │   ├── auth.js            # JWT protect + authorize middleware
│   │   ├── auditLog.js        # Logs every mutating request
│   │   ├── errorHandler.js
│   │   └── validation.js
│   ├── models/
│   │   ├── UserSQLite.js      # User CRUD (SQLite)
│   │   ├── CourseSQLite.js
│   │   ├── AttendanceSQLite.js
│   │   └── RoomSQLite.js
│   ├── routes/                # Express route definitions
│   ├── services/
│   │   ├── attendanceAI.js    # Risk prediction engine
│   │   ├── timetableGenerator.js
│   │   ├── substituteFinder.js
│   │   ├── enrollmentService.js
│   │   └── notificationService.js
│   ├── utils/
│   │   ├── autoSeed.js        # Auto-seeds DB on startup
│   │   ├── seedAll.js         # Manual full seed script
│   │   ├── logger.js
│   │   └── databaseManager.js
│   ├── data/
│   │   └── academic_engine.db # SQLite database file
│   └── server.js              # Entry point
│
└── frontend/
    └── src/
        ├── components/
        │   ├── auth/ProtectedRoute.jsx
        │   └── common/Navbar.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── SocketContext.jsx
        │   └── NotificationContext.jsx
        ├── pages/             # 16 page components
        ├── services/
        │   └── api.js         # Axios instance with JWT interceptor
        └── App.js             # All routes + providers
```


*Academic Optimization Engine — Intelligent Academic Management Platform*
"# academicoptimizationengine" 
