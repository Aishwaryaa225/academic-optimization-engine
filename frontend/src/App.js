import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/common/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Attendance from './pages/Attendance';
import Faculty from './pages/Faculty';
import Courses from './pages/Courses';
import RoomManagement from './pages/RoomsPage';
import Notifications from './pages/Notifications';
import Students from './pages/Students';
import Schedule from './pages/Schedule';
import DatabasePage from './pages/Database';
import AttendanceRisk from './pages/AttendanceRisk';
import TimetableGeneratorPage from './pages/TimetableGenerator';
import SubstituteFinderPage from './pages/SubstituteFinder';
import RoomHeatmap from './pages/RoomHeatmap';
import AuditTrail from './pages/AuditTrail';
import ParentPortal from './pages/ParentPortal';
import ProtectedRoute from './components/auth/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <NotificationProvider>
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <div className="min-h-screen bg-gray-50 academic-pattern">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route
                  path="/*"
                  element={
                    <ProtectedRoute>
                      <div className="flex flex-col min-h-screen">
                        <Navbar />
                        <main className="flex-1 p-6 flex justify-center items-start">
                          <div className="max-w-7xl w-full">
                            <Routes>
                              <Route path="/" element={<Navigate to="/dashboard" replace />} />
                              <Route path="/dashboard" element={<Dashboard />} />
                              <Route path="/attendance" element={<Attendance />} />
                              <Route path="/faculty" element={<Faculty />} />
                              <Route path="/courses" element={<Courses />} />
                              <Route path="/rooms" element={<RoomManagement />} />
                              <Route path="/notifications" element={<Notifications />} />
                              <Route path="/students" element={<Students />} />
                              <Route path="/schedule" element={<Schedule />} />
                              <Route path="/database" element={<DatabasePage />} />
                              <Route path="/risk" element={<AttendanceRisk />} />
                              <Route path="/timetable" element={<TimetableGeneratorPage />} />
                              <Route path="/substitutes" element={<SubstituteFinderPage />} />
                              <Route path="/heatmap" element={<RoomHeatmap />} />
                              <Route path="/audit" element={<AuditTrail />} />
                              <Route path="/parent" element={<ParentPortal />} />
                            </Routes>
                          </div>
                        </main>
                      </div>
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </div>
          </Router>
        </NotificationProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
