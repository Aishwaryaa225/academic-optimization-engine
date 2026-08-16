import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Home, BookOpen, Users, Calendar, Bell, Settings, DoorOpen } from 'lucide-react';

const MobileNavigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: Home, label: 'Dashboard', path: '/' },
    { icon: BookOpen, label: 'Courses', path: '/courses' },
    { icon: Calendar, label: 'Schedule', path: '/schedule' },
    { icon: Users, label: 'Faculty', path: '/faculty' },
    { icon: Users, label: 'Students', path: '/students' },
    { icon: DoorOpen, label: 'Rooms', path: '/rooms' },
    { icon: Calendar, label: 'Attendance', path: '/attendance' },
    { icon: Bell, label: 'Notifications', path: '/notifications' }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile Navigation */}
      <div className="mobile-nav md:hidden">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => {
              navigate(item.path);
              setIsOpen(false);
            }}
            className={`mobile-nav-item ${isActive(item.path) ? 'active' : ''}`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-xs">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Mobile Menu Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-50 md:hidden bg-[#800020] text-white p-2 rounded-full shadow-lg"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>
    </>
  );
};

export default MobileNavigation;
