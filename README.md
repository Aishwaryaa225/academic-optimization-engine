# Academic Optimization Engine

A comprehensive university management platform with role-based access control, AI-powered attendance risk prediction, automated timetable generation, substitute faculty finder, room utilisation heatmap, parent portal, and real-time notifications.

**Built with:** React 18 · Node.js · Express · SQLite · Socket.io · Tailwind CSS

---

## Table of Contents

1. [Overview](#overview)
2. [Existing System & Drawbacks](#existing-system--drawbacks)
3. [Proposed System](#proposed-system)
4. [Methodology](#methodology)
5. [Modules](#modules)
6. [Technology Stack](#technology-stack)
7. [Getting Started](#getting-started)
8. [Login Credentials](#login-credentials)
9. [API Endpoints](#api-endpoints)
10. [Project Structure](#project-structure)
11. [Q&A — Frequently Asked Questions](#qa--frequently-asked-questions)
12. [Future Enhancements](#future-enhancements)

---

## Overview

The Academic Optimization Engine is a unified web-based academic management platform that integrates attendance tracking, AI risk prediction, timetable generation, room management, and real-time notifications into a single system with role-based access for Administrators, Faculty, Students, and Parents.

---

## Existing System & Drawbacks

**Existing System:**
- Manual paper-based attendance registers entered into spreadsheets
- Disconnected Excel files for schedules, room bookings, faculty assignments
- Email-based communication for class cancellations and warnings
- Manual timetable construction — error-prone and time-consuming
- No substitute management system
- Periodic (end-of-semester) attendance shortage reports
- No room utilisation tracking
- Siloed role access — different unconnected tools

**Drawbacks:**
1. No real-time visibility — students are unaware of attendance status until too late
2. Manual data entry errors in attendance and timetable construction
3. Lack of integration — all systems are separate
4. Delayed warnings — shortage alerts arrive at end of term
5. No structured substitute-finding process
6. Poor resource utilisation — rooms are double-booked or underused
7. No role-based access — everyone sees the same interface
8. No audit trail — no accountability for changes
9. Not scalable with growing student/course numbers
10. No mobile access

---

## Proposed System

A centralised, web-based platform addressing all drawbacks with:

- **Role-adaptive dashboard** — each user sees only their relevant features
- **Real-time attendance tracking** — digital marking with instant student visibility
- **AI attendance risk predictor** — continuous monitoring with 5-level classification
- **Automated timetable generator** — conflict-free scheduling in one click
- **Substitute faculty finder** — ranked by department match and availability
- **Room utilisation heatmap** — visual overview of classroom usage
- **Parent portal** — parents monitor child's attendance and risk
- **Notification system** — role-based automated and manual notifications
- **Complete audit trail** — every data change logged with user and timestamp
- **JWT authentication** — secure role-specific access control
- **Brute-force detection** — admin notified after 3+ failed login attempts on an account

---

## Methodology

Developed using **Agile methodology** with 5 iterative phases:

**Phase 1 — Requirements Analysis**
- Stakeholder roles: Admin, Faculty, Student, Parent
- Workflows: attendance marking, timetable creation, room booking, substitute finding
- 75% attendance threshold defined as the risk boundary

**Phase 2 — System Design**
- Architecture: React frontend → Express REST API → SQLite database
- Normalised SQLite schema: users, courses, rooms, attendance, timetable, notifications, audit_log
- RESTful API with JWT middleware protecting all routes

**Phase 3 — Implementation**
- Backend: Node.js + Express + SQLite (sqlite3 driver)
- Frontend: React 18 + React Router v6 + Tailwind CSS + Lucide Icons
- Auth: JWT + bcrypt
- Real-time: Socket.io
- AI risk engine: pure SQL aggregation computing attendance percentages on demand

**Phase 4 — Testing & Validation**
- All API routes tested for correct role-based access
- Attendance risk calculations validated against known data sets
- Timetable generator tested for conflict detection

**Phase 5 — Deployment**
- Backend: port 5000, Frontend: port 3000
- Auto-seed on startup if DB has fewer than 10 users

### Risk Classification Logic

| Risk Level | Attendance % | Meaning |
|---|---|---|
| Critical 🔴 | Below 75% | Shortage — must attend N consecutive classes to recover |
| High 🟠 | 75–79% | One absence from shortage |
| Medium 🟡 | 80–84% | 2–3 absences from shortage |
| Low 🔵 | 85–89% | Watch list |
| Safe 🟢 | 90%+ | Satisfactory |


---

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

> If port 5000 is already in use:
> `for /f "tokens=5" %a in ('netstat -ano ^| findstr :5000') do taskkill /PID %a /F`

---

## Deployment Guide (Render.com)

The project includes a `render.yaml` file for one-click deployment. Follow these steps:

### Step 1 — Push to GitHub

```bash
cd C:\Users\lenove\Desktop\academic-optimization-engine
git init
git add .
git commit -m "Initial commit — Academic Optimization Engine"
git remote add origin https://github.com/YOUR_USERNAME/academic-optimization-engine.git
git push -u origin main
```

### Step 2 — Deploy Backend on Render

1. Go to **https://render.com** → Sign up / Log in
2. Click **New** → **Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Name:** `academic-engine-backend`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. Add **Environment Variables:**

   | Key | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `PORT` | `5000` |
   | `JWT_SECRET` | *(generate a long random string)* |
   | `CLIENT_URL` | *(your frontend URL — fill in after Step 3)* |

6. Add a **Disk** (for SQLite persistence):
   - **Name:** `sqlite-data`
   - **Mount Path:** `/app/data`
   - **Size:** 1 GB
7. Click **Deploy**
8. Copy the backend URL (e.g. `https://academic-engine-backend.onrender.com`)

### Step 3 — Deploy Frontend on Render

1. Click **New** → **Static Site**
2. Connect the same GitHub repo
3. Configure:
   - **Name:** `academic-engine-frontend`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `build`
4. Add **Environment Variable:**

   | Key | Value |
   |---|---|
   | `REACT_APP_API_URL` | `https://academic-engine-backend.onrender.com` |

5. Add a **Rewrite Rule:**
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Action:** Rewrite *(for React Router to work)*
6. Click **Deploy**
7. Copy the frontend URL (e.g. `https://academic-engine-frontend.onrender.com`)

### Step 4 — Update Backend CORS

Go back to your backend service on Render → **Environment** tab:
- Update `CLIENT_URL` to your frontend URL: `https://academic-engine-frontend.onrender.com`
- Click **Save Changes** — backend will redeploy automatically

### Step 5 — Verify Deployment

1. Open your frontend URL in a browser
2. Login with `admin@university.edu` / `admin123`
3. The database auto-seeds on first start — all demo data will be available

### Production Environment Variables Summary

**Backend (Render Web Service):**
```
NODE_ENV=production
PORT=5000
JWT_SECRET=<generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
CLIENT_URL=https://your-frontend.onrender.com
FRONTEND_URL=https://your-frontend.onrender.com
DB_PATH=/app/data/academic_engine.db
```

**Frontend (Render Static Site):**
```
REACT_APP_API_URL=https://your-backend.onrender.com
```

### Important Notes for Production

- **SQLite disk:** Render's free tier includes a persistent disk — the database survives restarts
- **Cold starts:** Free tier services sleep after 15 minutes of inactivity. First request after sleep takes ~30 seconds
- **JWT_SECRET:** Never use the default value in production — generate a strong random string
- **HTTPS:** Render provides free SSL certificates automatically
- **Auto-seed:** The database seeds automatically on first startup — no manual seed step needed

---

## Login Credentials

### Admin
| Email | Password |
|---|---|
| admin@university.edu | admin123 |

### Faculty (all password: faculty123)
| Email | Department |
|---|---|
| rajesh.kumar@university.edu | Computer Science |
| priya.sharma@university.edu | Mathematics |
| arjun.mehta@university.edu | Physics |
| kavitha.nair@university.edu | English Literature |
| suresh.reddy@university.edu | Chemistry |
| ananya.iyer@university.edu | Biology |
| vikram.patel@university.edu | Business Administration |

### Students (all password: student123)
| Email | Name | Roll No | Semester |
|---|---|---|---|
| student@university.edu | Aishwarya Shetty | STU001 | 1 |
| bhanu.priya@university.edu | Bhanu Priya M | STU002 | 2 |
| priya.lakshmi@university.edu | Priya Lakshmi | STU003 | 4 |
| keerthika.g@university.edu | Keerthika G | STU004 | 1 |
| arjun.nair@university.edu | Arjun Nair | STU005 | 3 |
| divya.menon@university.edu | Divya Menon | STU006 | 2 |
| rohit.gupta@university.edu | Rohit Gupta | STU007 | 5 |
| meera.nambiar@university.edu | Meera Nambiar | STU008 | 3 |

### Parents (all password: parent123)
| Email | Linked to |
|---|---|
| parent.shetty@gmail.com | STU001, STU009 |
| parent.menon@gmail.com | STU006 |
| parent.gupta@gmail.com | STU007 |
| parent.nambiar@gmail.com | STU008 |


---

## API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Register new user |
| POST | /api/auth/login | Public | Login and get JWT token |
| GET | /api/auth/me | Protected | Get current user |
| POST | /api/auth/logout | Protected | Logout |
| PUT | /api/auth/change-password | Protected | Change password |
| POST | /api/auth/refresh | Public | Refresh JWT token |

### Students
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/students | Admin/Faculty |
| POST | /api/students | Admin/Faculty |
| PUT | /api/students/:id | Admin/Faculty |
| DELETE | /api/students/:id | Admin/Faculty |

### Courses
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/courses | All |
| POST | /api/courses | Admin/Faculty |
| PUT | /api/courses/:id | Admin/Faculty |
| DELETE | /api/courses/:id | Admin/Faculty |

### Attendance
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/attendance | All (students see own only) |
| POST | /api/attendance/mark | Admin/Faculty |
| DELETE | /api/attendance/:id | Admin/Faculty |

### Risk
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/risk | Admin/Faculty |
| GET | /api/risk/student/:id | Student (own only) |
| GET | /api/risk/course/:id | Admin/Faculty |

### Timetable
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/timetable/generate | Admin/Faculty |
| POST | /api/timetable/save | Admin/Faculty |
| GET | /api/timetable | All |
| PATCH | /api/timetable/:id/cancel | Admin/Faculty |

### Substitutes
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/substitutes/find | Admin/Faculty |
| POST | /api/substitutes/assign | Admin/Faculty |
| GET | /api/substitutes/workload | Admin/Faculty |

### Notifications
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/notifications | All |
| POST | /api/notifications | Admin/Faculty |
| PUT | /api/notifications/:id/read | All |
| PUT | /api/notifications/read-all | All |
| DELETE | /api/notifications/:id | Admin/Faculty |
| GET | /api/notifications/unread/count | All |

### Parent Portal
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/parent/children | Parent |
| GET | /api/parent/risk | Parent |
| POST | /api/parent/link | Parent |
| DELETE | /api/parent/link/:studentId | Parent |
| GET | /api/parent/child/:id/attendance | Parent |
| GET | /api/parent/all-links | Admin/Faculty |
| POST | /api/parent/admin-link | Admin/Faculty |
| PUT | /api/parent/admin-link/:id | Admin/Faculty |
| DELETE | /api/parent/admin-link/:id | Admin/Faculty |

### Other
| Base Path | Description |
|---|---|
| /api/rooms | Room CRUD |
| /api/faculty | Faculty CRUD |
| /api/heatmap | Room utilisation data |
| /api/audit | Audit trail log |
| /api/database/stats | DB statistics |
| /api/database/browse/:table | Browse any table |
| /api/database/backup | Create backup |
| /api/database/backup/download | Download DB file |

---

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


---

## Q&A — Frequently Asked Questions

### General

**Q: What is the Academic Optimization Engine?**
A: It is a web-based university management platform that integrates attendance tracking, AI-powered risk prediction, timetable generation, substitute faculty finding, room utilisation analysis, and a parent monitoring portal into a single system with role-based access for Administrators, Faculty, Students, and Parents.

**Q: What problem does this system solve?**
A: It replaces disconnected manual processes (paper attendance, Excel timetables, email notifications) with a unified digital platform that provides real-time visibility, automated warnings, and data-driven decision support for academic institutions.

**Q: What technologies are used?**
A: React 18 (frontend), Node.js + Express (backend), SQLite (database), JWT + bcrypt (authentication), Socket.io (real-time), Tailwind CSS (styling), and Inter font (typography).

**Q: Does it require internet access?**
A: No. The application runs entirely on localhost. An internet connection is only needed to load the Inter font from Google Fonts on the login page.

**Q: What database does it use and why SQLite?**
A: SQLite is used because it is file-based (no separate server required), zero-configuration, and sufficient for a university-scale system. The database file is stored at `backend/data/academic_engine.db`.

---

### Authentication & Roles

**Q: What roles are available in the system?**
A: Four roles: **Admin**, **Faculty**, **Student**, and **Parent**. Each role has a specific permission set controlling what features they can access.

**Q: What is the difference between Admin and Faculty permissions?**
A: Admins have all permissions including `manage_faculty`, `manage_database`, and `audit` access. Faculty have most permissions (mark attendance, manage courses, manage students) but cannot access the Database page, Audit Trail, or manage other faculty accounts.

**Q: Can a student see other students' attendance records?**
A: No. The backend enforces this — the attendance endpoint checks the user's role and always returns only the logged-in student's own records, regardless of what the client requests.

**Q: How does the brute-force detection work?**
A: After 3 failed login attempts on a known email within 15 minutes, all admin accounts receive a high-priority "Suspicious Login Activity" notification. After 5 attempts, an escalated "Possible Brute-Force Attack" notification is sent. The counter resets on successful login or after 15 minutes of inactivity.

**Q: What email format is required to register?**
A: University roles (admin, faculty, student) must use `@university.edu` email addresses. Parent accounts must use a personal email (Gmail, etc.) and cannot use `@university.edu`.

**Q: Can two students have the same name?**
A: Yes. Names are not unique in the system — only email addresses and roll numbers must be unique.

**Q: What happens if I try to register with an email that already exists?**
A: The system returns a clear error: "This email is already registered. Please sign in or use a different email."

**Q: What are the password requirements?**
A: For students, faculty, and admins: minimum 8 characters, at least 1 uppercase letter, at least 1 number. For parents: minimum 6 characters.

---

### Attendance

**Q: How is attendance marked?**
A: Faculty or admins click "Mark Attendance" on the Attendance page, select a course and date, then set each student's status to Present, Late, or Absent. The system saves all records in bulk and immediately sends notifications to students and their parents.

**Q: What notifications are sent when attendance is marked?**
A: Every student receives a notification when attendance is marked for their course. Parents are only notified when their child is marked Absent or Late (not for Present, to avoid notification overload).

**Q: What is the minimum attendance requirement?**
A: 75%. Students below this threshold are classified as "Critical" risk and must attend consecutive classes to recover.

**Q: Can a student delete their attendance record?**
A: No. Only Faculty and Admin can delete attendance records.

---

### Attendance Risk AI

**Q: How does the AI risk predictor work?**
A: It runs a SQL aggregation query on the attendance table, computing the attendance percentage per student per course. It then classifies each record into one of 5 risk levels (Critical, High, Medium, Low, Safe) based on the 75% threshold.

**Q: What is "classes until shortage"?**
A: The number of additional absences a student can afford before their attendance drops below 75%. Calculated as: `floor((attended - 0.75 × total) / 0.75)`.

**Q: What is "classes needed to recover"?**
A: For students already below 75%, the number of consecutive classes they must attend to bring their percentage back to 75%. Calculated as: `ceil((0.75 × total - attended) / 0.25)`.

**Q: Does the risk update automatically?**
A: The risk is computed live from the database every time the page is loaded or refreshed. After attendance is marked, the risk is also checked asynchronously — if a student's risk becomes Critical or High, they and their parents receive an automatic alert (deduplicated to once per 24 hours per course).

---

### Timetable Generator

**Q: How does the timetable generator avoid conflicts?**
A: It tracks two sets: `facultyBusy` and `roomBusy`. For each course, it iterates through available days and time slots, only assigning a slot if both the faculty member and a room are free for that slot.

**Q: Can I configure how many classes per course per week?**
A: Yes. Click "Configure" on the Timetable page and set "Slots per course per week" (1–5) and select which days to include.

**Q: What happens when a class is cancelled?**
A: The timetable entry is marked as `is_cancelled = 1` with an optional reason. All enrolled students and their parents receive an automatic notification. Admin/Faculty can restore the class later.

**Q: Who gets notified when a new timetable is published?**
A: All students and all faculty receive a high-priority notification when a timetable is saved to the database.

---

### Substitute Faculty Finder

**Q: How are substitutes ranked?**
A: Faculty are scored on two criteria: same department (+50 points) and free at the requested time slot (+40 points). The highest-scoring available faculty appear at the top under "Same Department — Best Match".

**Q: What does "busy" mean in the substitute results?**
A: A faculty member is considered busy if they have a timetable entry that overlaps the requested slot on that day, or if they have already marked attendance on that specific date.

**Q: Can I assign a substitute and notify students?**
A: Yes. Use `POST /api/substitutes/assign` with the course, faculty, day, slot, and date. The substitute faculty, all enrolled students, and their parents are automatically notified.

---

### Parent Portal

**Q: How does a parent link their child?**
A: Parents can enter their child's roll number (e.g. STU001) on the "Link Child" tab of the Parent Portal. The system finds the student and creates the link. Both the parent and student receive notifications.

**Q: What can a parent see?**
A: Parents can view their child's attendance records (all dates, courses, present/absent/late), risk status per course, and receive automatic notifications for absences and risk warnings.

**Q: Can a parent link multiple children?**
A: Yes. Parents can link as many children as needed. Each child appears on the Overview tab with their own risk summary.

**Q: Can an admin manage parent-child links?**
A: Yes. Admins (and faculty) access the "Manage Links" tab in the Parent Portal to create, update, or delete any parent-student link.

---

### Notifications

**Q: What types of notifications exist?**
A: info, warning, alert, attendance, success. Each has a colour: blue, yellow, red, orange, green respectively.

**Q: What are the priority levels?**
A: low, medium, high. High priority notifications appear with bold styling and red colour accents.

**Q: Can students send notifications?**
A: No. Only Admin and Faculty can send notifications. Students and parents can only receive and read them.

**Q: What is a broadcast notification?**
A: A notification with no specific recipient (`recipient_id = NULL`). All users see broadcast notifications in addition to their personal ones.

---

### Technical

**Q: Why was MongoDB removed?**
A: The system was originally designed with MongoDB but was migrated to SQLite for simplicity and portability. SQLite requires no separate database server, making the setup process much simpler. All MongoDB model files are kept as stubs to prevent import errors.

**Q: What is the main entry point of the backend?**
A: `backend/server.js` — this is where Express is configured, all routes are registered, SQLite connects, and Socket.io initializes.

**Q: What is the main entry point of the frontend?**
A: `frontend/src/index.js` mounts React, `frontend/src/App.js` defines all routes and wraps the app in Auth, Socket, and Notification providers.

**Q: Why does the frontend proxy API calls?**
A: The `src/setupProxy.js` file uses `http-proxy-middleware` to forward all `/api/*` requests from the React dev server (port 3000) to the Express backend (port 5000). This avoids CORS issues during development.

**Q: What happens if the backend is offline?**
A: The `api.js` Axios interceptor detects network errors and sets `error.isOffline = true`. The login and register forms display a warning: "Backend server is not running. Start it with: cd backend && node server.js".

**Q: How does auto-seeding work?**
A: On server startup, after a 1.5-second delay (for DB tables to initialize), `autoSeed.js` checks if fewer than 10 users exist. If so, it inserts all demo users, courses, rooms, attendance records, parent links, and notifications. If users already exist, it only ensures parents and links are present.

**Q: Why was "Save to Database" removed from the register button?**
A: It was unnecessary technical detail for end users. The button now simply reads "Create Account".

**Q: How does the socket real-time work?**
A: When a user is logged in, `SocketContext.jsx` connects to the Socket.io server. The server can push `notification` events to all connected clients. The `NotificationContext.jsx` also polls `/api/notifications` every 15 seconds and shows toast popups for new notifications.

---

## Future Enhancements

1. **Biometric Attendance** — Fingerprint or face recognition for automated marking
2. **Mobile Application** — Native iOS/Android apps using React Native or Capacitor
3. **SMS/Email Alerts** — Automated SMS and email for attendance warnings beyond in-app notifications
4. **Predictive Grade Analytics** — Correlate attendance with academic performance to predict exam risk
5. **LMS Integration** — Sync with Moodle, Canvas, or Google Classroom
6. **Advanced Timetable Constraints** — Faculty preferences, lab equipment requirements, back-to-back limits
7. **Multi-institution Support** — Multi-tenancy for multiple colleges with isolated data
8. **Custom Report Builder** — PDF/Excel attendance and risk reports with configurable filters
9. **IoT Smart Attendance** — RFID or Bluetooth beacon integration for automatic presence detection
10. **Blockchain Certificates** — Tamper-proof digital attendance records verifiable by employers

---

*Academic Optimization Engine — Intelligent Academic Management Platform*
"# academicoptimizationengine" 
