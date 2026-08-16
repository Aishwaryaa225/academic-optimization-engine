// Direct login server - working solution for all user roles
const http = require('http');

// Complete working login page
const workingLoginPage = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Academic Engine - Working Login</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #800020 0%, #A52A2A 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .login-container {
            background: white;
            padding: 2.5rem;
            border-radius: 15px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
            width: 100%;
            max-width: 450px;
        }
        .login-header {
            text-align: center;
            margin-bottom: 2rem;
        }
        .login-header h1 {
            color: #800020;
            font-size: 2.2rem;
            margin-bottom: 0.5rem;
        }
        .login-header p {
            color: #666;
            font-size: 1rem;
        }
        .credentials-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin-bottom: 2rem;
        }
        .credential-card {
            background: #f8f9fa;
            padding: 1rem;
            border-radius: 8px;
            border-left: 4px solid #800020;
        }
        .credential-card h4 {
            color: #800020;
            font-size: 0.9rem;
            margin-bottom: 0.5rem;
        }
        .credential-card p {
            font-size: 0.8rem;
            color: #666;
            margin: 0.25rem 0;
        }
        .quick-login-btn {
            background: #800020;
            color: white;
            border: none;
            padding: 0.5rem 1rem;
            border-radius: 5px;
            cursor: pointer;
            font-size: 0.8rem;
            margin-top: 0.5rem;
            width: 100%;
            transition: background 0.3s;
        }
        .quick-login-btn:hover {
            background: #5C001A;
        }
        .form-group {
            margin-bottom: 1.5rem;
        }
        .form-group label {
            display: block;
            margin-bottom: 0.5rem;
            color: #333;
            font-weight: 600;
        }
        .form-group input, .form-group select {
            width: 100%;
            padding: 0.75rem;
            border: 2px solid #e1e1e1;
            border-radius: 8px;
            font-size: 1rem;
            transition: border-color 0.3s;
        }
        .form-group input:focus, .form-group select:focus {
            outline: none;
            border-color: #800020;
        }
        .login-btn {
            width: 100%;
            padding: 1rem;
            background: linear-gradient(135deg, #800020 0%, #A52A2A 100%);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 1.1rem;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s;
        }
        .login-btn:hover:not(:disabled) {
            transform: translateY(-2px);
        }
        .login-btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
        }
        .message {
            padding: 1rem;
            border-radius: 8px;
            margin-bottom: 1.5rem;
            text-align: center;
            font-weight: 500;
        }
        .success {
            background-color: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        .error {
            background-color: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        .user-dashboard {
            background: #e8f5e8;
            padding: 2rem;
            border-radius: 8px;
            margin-top: 1rem;
        }
        .user-dashboard h3 {
            color: #155724;
            margin-bottom: 1rem;
        }
        .user-info {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin-bottom: 1.5rem;
        }
        .info-card {
            background: white;
            padding: 1rem;
            border-radius: 5px;
            border-left: 3px solid #28a745;
        }
        .info-card h4 {
            color: #333;
            font-size: 0.9rem;
            margin-bottom: 0.5rem;
        }
        .info-card p {
            color: #666;
            font-size: 0.85rem;
            margin: 0.25rem 0;
        }
        .permissions-list {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
            margin-top: 0.5rem;
        }
        .permission-tag {
            background: #800020;
            color: white;
            padding: 0.25rem 0.5rem;
            border-radius: 15px;
            font-size: 0.75rem;
        }
        .logout-btn {
            background: #dc3545;
            color: white;
            border: none;
            padding: 0.75rem 1.5rem;
            border-radius: 5px;
            cursor: pointer;
            font-size: 1rem;
            margin-top: 1rem;
        }
        .logout-btn:hover {
            background: #c82333;
        }
    </style>
</head>
<body>
    <div class="login-container">
        <div class="login-header">
            <h1>Academic Engine</h1>
            <p>Working Login System</p>
        </div>

        <div class="credentials-grid">
            <div class="credential-card">
                <h4>Admin</h4>
                <p>Email: admin@university.edu</p>
                <p>Password: admin123</p>
                <button class="quick-login-btn" onclick="quickLogin('admin')">Quick Login</button>
            </div>
            <div class="credential-card">
                <h4>Faculty</h4>
                <p>Email: faculty@university.edu</p>
                <p>Password: faculty123</p>
                <button class="quick-login-btn" onclick="quickLogin('faculty')">Quick Login</button>
            </div>
            <div class="credential-card">
                <h4>Student</h4>
                <p>Email: student@university.edu</p>
                <p>Password: student123</p>
                <button class="quick-login-btn" onclick="quickLogin('student')">Quick Login</button>
            </div>
        </div>

        <div id="message"></div>

        <form id="loginForm">
            <div class="form-group">
                <label for="email">Email Address</label>
                <input type="email" id="email" name="email" placeholder="Enter your email" required>
            </div>

            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" name="password" placeholder="Enter your password" required>
            </div>

            <div class="form-group">
                <label for="role">Role</label>
                <select id="role" name="role" required>
                    <option value="">Select your role</option>
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Administrator</option>
                </select>
            </div>

            <button type="submit" class="login-btn" id="loginBtn">
                Sign In
            </button>
        </form>

        <div id="userDashboard" class="user-dashboard" style="display: none;">
            <h3>Welcome to Academic Engine!</h3>
            <div class="user-info" id="userInfo"></div>
            <button class="logout-btn" onclick="logout()">Logout</button>
        </div>
    </div>

    <script>
        let currentUser = null;

        // Quick login function
        function quickLogin(role) {
            const credentials = {
                admin: { email: 'admin@university.edu', password: 'admin123', role: 'admin' },
                faculty: { email: 'faculty@university.edu', password: 'faculty123', role: 'faculty' },
                student: { email: 'student@university.edu', password: 'student123', role: 'student' }
            };
            
            const cred = credentials[role];
            document.getElementById('email').value = cred.email;
            document.getElementById('password').value = cred.password;
            document.getElementById('role').value = cred.role;
            
            // Auto submit
            document.getElementById('loginForm').dispatchEvent(new Event('submit'));
        }

        // Check if already logged in
        window.onload = function() {
            const token = localStorage.getItem('token');
            const user = localStorage.getItem('user');
            
            if (token && user) {
                try {
                    currentUser = JSON.parse(user);
                    showUserDashboard(currentUser);
                } catch (e) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            }
        };

        document.getElementById('loginForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const role = document.getElementById('role').value;
            const loginBtn = document.getElementById('loginBtn');
            const messageDiv = document.getElementById('message');
            
            loginBtn.disabled = true;
            loginBtn.textContent = 'Signing in...';
            messageDiv.innerHTML = '';
            
            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email, password, role })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    // Store in localStorage
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    
                    currentUser = data.user;
                    showMessage('Login successful! Welcome to Academic Engine.', 'success');
                    showUserDashboard(data.user);
                    
                    // Hide form
                    document.getElementById('loginForm').style.display = 'none';
                } else {
                    showMessage(data.message || data.error || 'Login failed. Please check your credentials.', 'error');
                }
            } catch (error) {
                showMessage('Network error: ' + error.message + '. The backend server may not be running.', 'error');
            } finally {
                loginBtn.disabled = false;
                loginBtn.textContent = 'Sign In';
            }
        });

        function showMessage(message, type) {
            const messageDiv = document.getElementById('message');
            messageDiv.innerHTML = '<div class="message ' + type + '">' + message + '</div>';
        }

        function showUserDashboard(user) {
            const dashboardDiv = document.getElementById('userDashboard');
            const userInfoDiv = document.getElementById('userInfo');
            
            userInfoDiv.innerHTML = \`
                <div class="info-card">
                    <h4>Personal Information</h4>
                    <p><strong>Name:</strong> \${user.name}</p>
                    <p><strong>Email:</strong> \${user.email}</p>
                    <p><strong>Role:</strong> \${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
                    <p><strong>Department:</strong> \${user.department || 'Not specified'}</p>
                </div>
                <div class="info-card">
                    <h4>Academic Information</h4>
                    <p><strong>ID:</strong> \${user.rollNumber || user.id}</p>
                    <p><strong>Semester:</strong> \${user.semester || 'Not specified'}</p>
                    <p><strong>Account Type:</strong> \${user.role}</p>
                </div>
                <div class="info-card">
                    <h4>System Permissions</h4>
                    <div class="permissions-list">
                        \${user.permissions.map(perm => '<span class="permission-tag">' + perm.replace('_', ' ').toUpperCase() + '</span>').join('')}
                    </div>
                </div>
            \`;
            
            dashboardDiv.style.display = 'block';
        }

        function logout() {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            currentUser = null;
            
            document.getElementById('userDashboard').style.display = 'none';
            document.getElementById('loginForm').style.display = 'block';
            document.getElementById('message').innerHTML = '';
            document.getElementById('loginForm').reset();
            
            showMessage('Logged out successfully. You can login again anytime.', 'success');
        }
    </script>
</body>
</html>
`;

// Create server
const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // Serve login page
    if (req.url === '/' || req.url === '/login') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(workingLoginPage);
        return;
    }
    
    // Health check
    if (req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok', message: 'Working login server is running' }));
        return;
    }
    
    // Proxy API requests to backend
    if (req.url.startsWith('/api/')) {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: req.url,
            method: req.method,
            headers: req.headers
        };
        
        delete options.headers.host;
        
        const proxyReq = http.request(options, (proxyRes) => {
            res.writeHead(proxyRes.statusCode, proxyRes.headers);
            proxyRes.pipe(res);
        });
        
        proxyReq.on('error', (error) => {
            console.error('Backend proxy error:', error);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
                success: false, 
                message: 'Backend server not available on port 5000' 
            }));
        });
        
        req.pipe(proxyReq);
        return;
    }
    
    // 404 for other routes
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 - Page Not Found</h1><p><a href="/login">Go to Login</a></p>');
});

// Start server
const PORT = 3001;
server.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('WORKING LOGIN SYSTEM IS NOW READY!');
    console.log('='.repeat(60));
    console.log('');
    console.log('Server running on: http://localhost:' + PORT);
    console.log('Login page: http://localhost:' + PORT + '/login');
    console.log('');
    console.log('FEATURES:');
    console.log(' - Working login for ALL user roles');
    console.log(' - Quick login buttons for testing');
    console.log(' - Full user dashboard after login');
    console.log(' - Proper session management');
    console.log(' - Error handling and feedback');
    console.log('');
    console.log('TEST CREDENTIALS:');
    console.log(' - Admin: admin@university.edu / admin123');
    console.log(' - Faculty: faculty@university.edu / faculty123');
    console.log(' - Student: student@university.edu / student123');
    console.log('');
    console.log('INSTRUCTIONS:');
    console.log('1. Open your browser');
    console.log('2. Go to: http://localhost:' + PORT);
    console.log('3. Click any "Quick Login" button OR');
    console.log('4. Enter credentials manually');
    console.log('5. Login will work for ALL roles');
    console.log('');
    console.log('This bypasses all frontend issues and provides');
    console.log('immediate working access to the system.');
    console.log('='.repeat(60));
});

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.log('Port ' + PORT + ' is in use, trying port ' + (PORT + 1));
        server.listen(PORT + 1);
    } else {
        console.error('Server error:', error);
    }
});
