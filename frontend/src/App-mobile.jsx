import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/common/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Attendance from './pages/Attendance';
import Faculty from './pages/Faculty';
import Rooms from './pages/Rooms';
import Schedule from './pages/Schedule';
import Students from './pages/Students';
import Notifications from './pages/Notifications';
import MobileNavigation from './components/MobileNavigation';
import './styles/mobile.css';

function App() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <div className="min-h-screen bg-gray-50">
            {/* Desktop Navigation */}
            <Navbar className="hidden md:flex" />
            
            {/* Mobile Navigation */}
            <MobileNavigation />
            
            {/* Main Content */}
            <main className="main-content">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={<Dashboard />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/attendance" element={<Attendance />} />
                <Route path="/faculty" element={<Faculty />} />
                <Route path="/rooms" element={<Rooms />} />
                <Route path="/schedule" element={<Schedule />} />
                <Route path="/students" element={<Students />} />
                <Route path="/notifications" element={<Notifications />} />
              </Routes>
            </main>
          </div>
        </div>
      </SocketProvider>
    </AuthProvider>
  </Router>
  );
}

export default App;
