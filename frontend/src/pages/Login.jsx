import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { Users, Lock, Mail, Eye, EyeOff, GraduationCap, AlertCircle, UserPlus, LogIn, CheckCircle, Heart, Baby } from 'lucide-react';

const DEPARTMENTS = [
  'Computer Science', 'Mathematics', 'Physics', 'English Literature',
  'Chemistry', 'Biology', 'Business Administration', 'Administration'
];

// Child names shown next to parent entries in quick login — kept for reference only
const PARENT_CHILDREN = {};
const QUICK_USERS = [];
const ROLE_COLORS = {};

const checkPassword = (pw, role = 'student') => {
  if (role === 'parent') {
    return [
      { ok: pw.length >= 6, msg: 'At least 6 characters' },
    ];
  }
  return [
    { ok: pw.length >= 8, msg: 'At least 8 characters' },
    { ok: /[A-Z]/.test(pw), msg: '1 uppercase letter' },
    { ok: /[0-9]/.test(pw), msg: '1 number' },
  ];
};

const Login = () => {
  const [mode, setMode] = useState('login');
  const [formData, setFormData] = useState({ email: '', password: '', role: 'student', semester: '1' });
  const [regData, setRegData] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'student', department: '', semester: '1', roll_number: '', child_roll: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');
  const [parentWelcome, setParentWelcome] = useState(null);
  const [backendOnline, setBackendOnline] = useState(null); // null=checking, true=online, false=offline
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  // Check if backend is reachable on mount
  useEffect(() => {
    api.get('/api/health')
      .then(() => setBackendOnline(true))
      .catch(() => setBackendOnline(false));
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleRegChange = (e) => setRegData({ ...regData, [e.target.name]: e.target.value });

  const handleQuickSelect = (u) => {
    setFormData({ email: u.email, password: u.password, role: u.role, semester: u.semester || '1' });
    setMode('login');
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const universityRoles = ['admin', 'faculty', 'student'];
    if (universityRoles.includes(formData.role) && !formData.email.toLowerCase().endsWith('@university.edu')) {
      setError('University accounts must use a @university.edu email address.');
      setLoading(false);
      return;
    }
    if (formData.role === 'parent' && formData.email.toLowerCase().endsWith('@university.edu')) {
      setError('Parent accounts must use a personal email (not @university.edu).');
      setLoading(false);
      return;
    }
    try {
      const result = await login(formData.email, formData.password, formData.role, formData.semester);
      if (result.success) {
        if (result.user?.role === 'parent') {
          let children = [];
          try {
            const res = await api.get('/api/parent/children');
            children = res.data.data || [];
          } catch (childErr) {
            console.warn('Could not fetch children:', childErr?.response?.data || childErr.message);
          }
          setParentWelcome({ parentName: result.user.name, children });
          setTimeout(() => navigate('/parent'), 3000);
          return;
        }
        setTimeout(() => navigate('/'), 100);
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (err) {
      if (err.isOffline) {
        setError('⚠️ Backend server is not running. Start the backend with: cd backend && node server.js');
      } else {
        setError(err.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setRegSuccess('');
    if (!regData.name.trim()) { setError('Full name is required.'); setLoading(false); return; }
    const universityRoles = ['admin', 'faculty', 'student'];
    if (universityRoles.includes(regData.role) && !regData.email.toLowerCase().endsWith('@university.edu')) {
      setError('University accounts must use a @university.edu email address.');
      setLoading(false);
      return;
    }
    if (regData.role === 'parent' && regData.email.toLowerCase().endsWith('@university.edu')) {
      setError('Parent accounts must use a personal email address (not @university.edu).');
      setLoading(false);
      return;
    }
    // Roll number required for students
    if (regData.role === 'student' && !regData.roll_number.trim()) {
      setError('Roll number is required for students. Each student must have a unique roll number.');
      setLoading(false);
      return;
    }
    const pwRules = checkPassword(regData.password, regData.role);
    const failed = pwRules.find(r => !r.ok);
    if (failed) { setError('Password: ' + failed.msg); setLoading(false); return; }
    if (regData.password !== regData.confirmPassword) { setError('Passwords do not match.'); setLoading(false); return; }
    try {
      // Step 1 — Register
      const regRes = await api.post('/api/auth/register', {
        name: regData.name.trim(),
        email: regData.email.trim().toLowerCase(),
        password: regData.password,
        role: regData.role,
        department: regData.department || null,
        semester: regData.role === 'student' ? parseInt(regData.semester) : null,
        rollNumber: regData.roll_number || null,
        childRollNumber: regData.role === 'parent' && regData.child_roll ? regData.child_roll.trim().toUpperCase() : null,
      });

      // Step 2 — Auto-login with the same credentials
      setRegSuccess('Account created! Signing you in...');
      const result = await login(
        regData.email.trim().toLowerCase(),
        regData.password,
        regData.role,
        regData.role === 'student' ? regData.semester : undefined
      );

      if (result.success) {
        // Show parent welcome banner if children were linked
        const linked = regRes.data?.linkedChildren || [];
        if (regData.role === 'parent' && linked.length > 0) {
          setParentWelcome({ parentName: regData.name.trim(), children: linked });
          setTimeout(() => navigate('/parent'), 3500);
          return;
        }
        navigate('/');
      } else {
        setRegSuccess('Account created! Please sign in.');
        setRegData({ name: '', email: '', password: '', confirmPassword: '', role: 'student', department: '', semester: '1', roll_number: '', child_roll: '' });
        setTimeout(() => { setMode('login'); setRegSuccess(''); }, 2000);
      }
    } catch (err) {
      if (err.isOffline) {
        setError('⚠️ Backend server is not running. Start it with: cd backend && node server.js');
      } else {
        // Backend sends error in either .error or .message field
        const msg = err.response?.data?.error || err.response?.data?.message || 'Registration failed. Please try again.';
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const pwRules = checkPassword(regData.password, regData.role);

  // ── Parent welcome screen ────────────────────────────────────────────────
  if (parentWelcome) {
    return (
      <div className="min-h-screen flex items-center justify-center academic-pattern px-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-fade-in">
          <div className="bg-gradient-to-r from-[#800020] to-[#A52A2A] px-8 py-8 text-center">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Welcome, {parentWelcome.parentName}!</h1>
            <p className="text-white/80 mt-1 text-sm">Parent Portal — Academic Optimization Engine</p>
          </div>
          <div className="p-8 text-center">
            <p className="text-gray-600 mb-6 text-sm">You are registered as the parent/guardian of:</p>
            <div className="space-y-3 mb-8">
              {parentWelcome.children.length > 0 ? parentWelcome.children.map((child, i) => (
                <div key={i} className="flex items-center gap-4 bg-pink-50 border border-pink-200 rounded-xl px-5 py-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#800020] to-[#A52A2A] flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {(child.name || '?').charAt(0)}
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-gray-900 text-base">{child.name}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                      {child.roll_number && <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded">{child.roll_number}</span>}
                      {child.department && <span>{child.department}</span>}
                      {child.semester && <span>Sem {child.semester}</span>}
                    </div>
                  </div>
                  <Baby className="w-5 h-5 text-pink-400 ml-auto flex-shrink-0" />
                </div>
              )) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-5 py-4 text-sm text-yellow-700">
                  No children linked yet. You can link your child from the Parent Portal using their roll number.
                </div>
              )}
            </div>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
              <div className="w-4 h-4 border-2 border-[#800020] border-t-transparent rounded-full animate-spin" />
              Redirecting to Parent Portal...
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center academic-pattern px-4 py-8">
      <div className="w-full max-w-md flex flex-col animate-fade-in">

        <div className="bg-white rounded-xl shadow-xl overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-[#800020] to-[#A52A2A] px-6 py-5 text-center">
            <div className="mx-auto w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-3">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white mb-1">Academic Optimization Engine</h1>
            <p className="text-white/80 text-xs">Academic Optimization Engine</p>
          </div>

          <div className="flex border-b border-gray-200">
            <button onClick={() => { setMode('login'); setError(''); setRegSuccess(''); }}
              className={'flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ' + (mode === 'login' ? 'border-b-2 border-[#800020] text-[#800020]' : 'text-gray-500 hover:text-gray-700')}>
              <LogIn className="w-4 h-4" />Sign In
            </button>
            <button onClick={() => { setMode('register'); setError(''); setRegSuccess(''); }}
              className={'flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ' + (mode === 'register' ? 'border-b-2 border-[#800020] text-[#800020]' : 'text-gray-500 hover:text-gray-700')}>
              <UserPlus className="w-4 h-4" />Register
            </button>
          </div>

          <div className="px-6 py-5 flex-1">
            {/* Backend offline banner */}
            {backendOnline === false && (
              <div className="bg-orange-50 border border-orange-300 rounded-lg px-3 py-2 mb-4 text-xs text-orange-800">
                <div className="font-semibold mb-0.5">⚠️ Backend server is offline</div>
                <div>Start it with: <code className="bg-orange-100 px-1 rounded font-mono">cd backend &amp;&amp; node server.js</code></div>
              </div>
            )}
            {regSuccess && (
              <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 mb-4 flex items-center gap-2 text-green-700 text-sm">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />{regSuccess}
              </div>
            )}
            {mode === 'login' && formData.email && !error && (
              <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 mb-4 text-xs text-green-700">
                Selected: {formData.email} - click Sign in
              </div>
            )}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg mb-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span className="text-xs">{error}</span>
              </div>
            )}

            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="form-label text-xs block mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input name="email" type="email" required value={formData.email} onChange={handleChange} placeholder="email@university.edu" className="form-input pl-9 text-sm py-2 w-full" />
                  </div>
                </div>
                <div>
                  <label className="form-label text-xs block mb-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input name="password" type={showPassword ? 'text' : 'password'} required value={formData.password} onChange={handleChange} placeholder="Enter your password" className="form-input pl-9 pr-10 text-sm py-2 w-full" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="form-label text-xs block mb-1">Role</label>
                  <select name="role" value={formData.role} onChange={handleChange} className="form-input text-sm py-2 w-full">
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Administrator</option>
                    <option value="parent">Parent</option>
                  </select>
                </div>
                {formData.role === 'student' && (
                  <div>
                    <label className="form-label text-xs block mb-1">Semester</label>
                    <select name="semester" value={formData.semester} onChange={handleChange} className="form-input text-sm py-2 w-full">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={String(s)}>Semester {s}</option>)}
                    </select>
                  </div>
                )}
                <button type="submit" disabled={loading} className="btn btn-primary w-full flex items-center justify-center py-2.5 text-sm font-semibold">
                  {loading ? 'Signing in...' : 'Sign in'}
                </button>
              </form>
            )}

            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3">
                <div>
                  <label className="form-label text-xs block mb-1">Full Name *</label>
                  <input name="name" type="text" required value={regData.name} onChange={handleRegChange} placeholder="e.g. Aishwarya Shetty" className="form-input text-sm py-2 w-full" />
                </div>
                <div>
                  <label className="form-label text-xs block mb-1">Role *</label>
                  <select name="role" value={regData.role} onChange={handleRegChange} className="form-input text-sm py-2 w-full">
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="parent">Parent</option>
                  </select>
                </div>
                <div>
                  <label className="form-label text-xs block mb-1">
                    Email *
                    {['student', 'faculty'].includes(regData.role) && <span className="text-gray-400 ml-1">(must end with @university.edu)</span>}
                    {regData.role === 'parent' && <span className="text-pink-500 ml-1">(use your personal email)</span>}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input name="email" type="email" required value={regData.email} onChange={handleRegChange}
                      placeholder={
                        ['student', 'faculty'].includes(regData.role) ? 'name@university.edu' :
                          regData.role === 'parent' ? 'yourname@gmail.com' : 'your@email.com'
                      }
                      className="form-input pl-9 text-sm py-2 w-full" />
                  </div>
                </div>
                <div>
                  <label className="form-label text-xs block mb-1">Department</label>
                  <select name="department" value={regData.department} onChange={handleRegChange} className="form-input text-sm py-2 w-full">
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                {regData.role === 'student' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="form-label text-xs block mb-1">Semester</label>
                      <select name="semester" value={regData.semester} onChange={handleRegChange} className="form-input text-sm py-2 w-full">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={String(s)}>Sem {s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="form-label text-xs block mb-1">Roll Number <span className="text-red-500">*</span></label>
                      <input name="roll_number" type="text" required value={regData.roll_number}
                        onChange={handleRegChange} placeholder="e.g. STU010"
                        className="form-input text-sm py-2 w-full" />
                      <p className="text-xs text-gray-400 mt-0.5">Must be unique per student</p>
                    </div>
                  </div>
                )}
                {regData.role === 'parent' && (
                  <div className="bg-pink-50 border border-pink-200 rounded-lg p-3">
                    <label className="form-label text-xs block mb-1 text-pink-800">
                      Child's Roll Number <span className="text-gray-400 font-normal">(optional — link your child now)</span>
                    </label>
                    <input name="child_roll" type="text" value={regData.child_roll}
                      onChange={handleRegChange} placeholder="e.g. STU001"
                      className="form-input text-sm py-2 w-full" />
                    <p className="text-xs text-pink-600 mt-1">
                      Enter your child's roll number to instantly link their account. You can also link later from the Parent Portal.
                    </p>
                  </div>
                )}
                <div>
                  <label className="form-label text-xs block mb-1">Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input name="password" type={showRegPassword ? 'text' : 'password'} required value={regData.password} onChange={handleRegChange} placeholder="Min 8 chars, 1 uppercase, 1 number" className="form-input pl-9 pr-10 text-sm py-2 w-full" />
                    <button type="button" onClick={() => setShowRegPassword(!showRegPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {regData.password && (
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {pwRules.map((r, i) => (
                        <span key={i} className={'text-xs ' + (r.ok ? 'text-green-600' : 'text-gray-400')}>
                          {r.ok ? 'ok' : 'o'} {r.msg}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="form-label text-xs block mb-1">Confirm Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input name="confirmPassword" type="password" required value={regData.confirmPassword} onChange={handleRegChange} placeholder="Repeat password" className="form-input pl-9 text-sm py-2 w-full" />
                  </div>
                  {regData.confirmPassword && regData.password !== regData.confirmPassword && (
                    <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                  )}
                </div>
                <button type="submit" disabled={loading} className="btn btn-primary w-full flex items-center justify-center py-2.5 text-sm font-semibold mt-1">
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>
                <div className="text-center pt-2">
                  <span className="text-xs text-gray-500">Already have an account? </span>
                  <button type="button" onClick={() => { setMode('login'); setError(''); }}
                    className="text-xs text-[#800020] font-semibold hover:underline">
                    Sign in here
                  </button>
                </div>
              </form>
            )}

            {mode === 'login' && (
              <div className="text-center pt-2 pb-1">
                <span className="text-xs text-gray-500">New user? </span>
                <button type="button" onClick={() => { setMode('register'); setError(''); }}
                  className="text-xs text-[#800020] font-semibold hover:underline">
                  Create an account
                </button>
              </div>
            )}
          </div>

          <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-400">Academic Optimization Engine — University accounts require @university.edu email</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
