import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { GraduationCap, LogIn, UserPlus } from 'lucide-react';

const Login = () => {
  const [mode, setMode] = useState('login');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');
    const role = formData.get('role');
    const semester = formData.get('semester');
    
    const universityRoles = ['admin', 'faculty', 'student'];
    if (universityRoles.includes(role) && !email.toLowerCase().endsWith('@university.edu')) {
      alert('University accounts must use a @university.edu email address.');
      return;
    }
    if (role === 'parent' && email.toLowerCase().endsWith('@university.edu')) {
      alert('Parent accounts must use a personal email (not @university.edu).');
      return;
    }
    try {
      const result = await login(email, password, role, semester);
      if (result.success) {
        navigate('/');
      } else {
        alert(result.error || 'Login failed');
      }
    } catch (err) {
      if (err.isOffline) {
        alert('⚠️ Backend server is not running. Start the backend with: cd backend && node server.js');
      } else {
        alert(err.message || 'Login failed. Please try again.');
      }
    }
  };

  // ── Parent welcome screen ────────────────────────────────────────────────
  // Removed to prevent re-render flickering

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6', padding: '32px' }}>
      <div style={{ width: '100%', maxWidth: '448px' }}>
        <div style={{ backgroundColor: 'white', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e5e7eb' }}>
          <div style={{ backgroundColor: '#800020', padding: '24px 32px', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <GraduationCap size={32} color="white" />
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: 'white', marginBottom: '4px' }}>Academic Optimization Engine</h1>
            <p style={{ fontSize: '14px', color: 'white' }}>Academic Optimization Engine</p>
          </div>

          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
            <button 
              onClick={() => setMode('login')}
              style={{ 
                flex: 1, 
                padding: '16px', 
                fontSize: '14px', 
                fontWeight: '600', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '8px',
                backgroundColor: mode === 'login' ? 'white' : 'transparent',
                borderBottom: mode === 'login' ? '3px solid #800020' : 'none',
                color: mode === 'login' ? '#800020' : '#6b7280',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <LogIn size={16} />
              Sign In
            </button>
            <button 
              onClick={() => setMode('register')}
              style={{ 
                flex: 1, 
                padding: '16px', 
                fontSize: '14px', 
                fontWeight: '600', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '8px',
                backgroundColor: mode === 'register' ? 'white' : 'transparent',
                borderBottom: mode === 'register' ? '3px solid #800020' : 'none',
                color: mode === 'register' ? '#800020' : '#6b7280',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <UserPlus size={16} />
              Register
            </button>
          </div>

          <div style={{ padding: '32px' }}>
            {mode === 'login' && (
              <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Email Address</label>
                  <input name="email" type="email" required placeholder="email@university.edu" style={{ width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Password</label>
                  <input name="password" type="password" required placeholder="Enter your password" style={{ width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Role</label>
                  <select name="role" defaultValue="student" style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }}>
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Administrator</option>
                    <option value="parent">Parent</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Semester</label>
                  <select name="semester" defaultValue="1" style={{ width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={String(s)}>Sem {s}</option>)}
                  </select>
                </div>
                <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#800020', color: 'white', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
                  Sign in
                </button>
              </form>
            )}
            {mode === 'register' && (
              <form onSubmit={(e) => { e.preventDefault(); alert('Registration functionality - please implement'); }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Full Name *</label>
                  <input name="name" type="text" required placeholder="e.g. Aishwarya Shetty" style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Role *</label>
                  <select name="role" defaultValue="student" style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }}>
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="parent">Parent</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Email *</label>
                  <input name="email" type="email" required placeholder="name@university.edu" style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Department</label>
                  <select name="department" style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }}>
                    <option value="">Select Department</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="English Literature">English Literature</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="Business Administration">Business Administration</option>
                    <option value="Administration">Administration</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Semester</label>
                  <select name="semester" defaultValue="1" style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={String(s)}>Sem {s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Roll Number *</label>
                  <input name="roll_number" type="text" required placeholder="e.g. STU010" style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Password *</label>
                  <input name="password" type="password" required placeholder="Min 8 chars, 1 uppercase, 1 number" style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Confirm Password *</label>
                  <input name="confirmPassword" type="password" required placeholder="Repeat password" style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }} />
                </div>
                <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#800020', color: 'white', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
                  Create Account
                </button>
                <div style={{ textAlign: 'center', paddingTop: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>Already have an account? </span>
                  <button type="button" onClick={() => setMode('login')} style={{ fontSize: '12px', color: '#800020', fontWeight: '600', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}>
                    Sign in here
                  </button>
                </div>
              </form>
            )}
          </div>

          <div style={{ backgroundColor: '#f9fafb', padding: '16px 32px', borderTop: '1px solid #e5e7eb', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: '#6b7280' }}>Academic Optimization Engine — University accounts require @university.edu email</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
