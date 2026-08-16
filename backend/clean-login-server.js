// Clean, glitch-free login server
const http = require('http');

// Simple, clean login page without any glitches
const cleanLoginPage = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Academic Engine Login</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #f5f5f5;
            margin: 0;
            padding: 20px;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
        }
        .login-box {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            width: 100%;
            max-width: 400px;
        }
        .login-box h2 {
            text-align: center;
            color: #333;
            margin-bottom: 20px;
        }
        .form-group {
            margin-bottom: 15px;
        }
        .form-group label {
            display: block;
            margin-bottom: 5px;
            color: #555;
            font-weight: bold;
        }
        .form-group input, .form-group select {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
            box-sizing: border-box;
            font-size: 14px;
        }
        .form-group input:focus, .form-group select:focus {
            outline: none;
            border-color: #800020;
        }
        .login-btn {
            width: 100%;
            padding: 12px;
            background: #800020;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            font-weight: bold;
        }
        .login-btn:hover {
            background: #600018;
        }
        .login-btn:disabled {
            background: #ccc;
            cursor: not-allowed;
        }
        .message {
            padding: 10px;
            margin-bottom: 15px;
            border-radius: 5px;
            text-align: center;
            font-size: 14px;
        }
        .success {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        .credentials {
            background: #e7f3ff;
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 20px;
            font-size: 12px;
        }
        .credentials h4 {
            margin: 0 0 10px 0;
            color: #0066cc;
        }
        .credentials p {
            margin: 5px 0;
            color: #333;
        }
        .quick-login {
            display: flex;
            gap: 10px;
            margin-bottom: 20px;
        }
        .quick-btn {
            flex: 1;
            padding: 8px;
            background: #f0f0f0;
            border: 1px solid #ddd;
            border-radius: 3px;
            cursor: pointer;
            font-size: 12px;
        }
        .quick-btn:hover {
            background: #e0e0e0;
        }
        .user-info {
            background: #e8f5e8;
            padding: 20px;
            border-radius: 5px;
            margin-top: 20px;
            display: none;
        }
        .user-info h3 {
            margin: 0 0 15px 0;
            color: #155724;
        }
        .info-row {
            margin: 8px 0;
            font-size: 14px;
        }
        .info-label {
            font-weight: bold;
            color: #333;
        }
        .logout-btn {
            background: #dc3545;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 3px;
            cursor: pointer;
            margin-top: 15px;
        }
        .logout-btn:hover {
            background: #c82333;
        }
    </style>
</head>
<body>
    <div class="login-box">
        <h2>Academic Engine Login</h2>
        
        <div class="credentials">
            <h4>Test Credentials:</h4>
            <p><strong>Admin:</strong> admin@university.edu / admin123</p>
            <p><strong>Faculty:</strong> faculty@university.edu / faculty123</p>
            <p><strong>Student:</strong> student@university.edu / student123</p>
        </div>
        
        <div class="quick-login">
            <button class="quick-btn" onclick="quickLogin('admin')">Admin</button>
            <button class="quick-btn" onclick="quickLogin('faculty')">Faculty</button>
            <button class="quick-btn" onclick="quickLogin('student')">Student</button>
        </div>
        
        <div id="message"></div>
        
        <form id="loginForm">
            <div class="form-group">
                <label for="email">Email:</label>
                <input type="email" id="email" name="email" required>
            </div>
            
            <div class="form-group">
                <label for="password">Password:</label>
                <input type="password" id="password" name="password" required>
            </div>
            
            <div class="form-group">
                <label for="role">Role:</label>
                <select id="role" name="role" required>
                    <option value="">Select Role</option>
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Administrator</option>
                </select>
            </div>
            
            <button type="submit" class="login-btn" id="loginBtn">Login</button>
        </form>
        
        <div id="userInfo" class="user-info">
            <h3>Login Successful!</h3>
            <div id="userDetails"></div>
            <button class="logout-btn" onclick="logout()">Logout</button>
        </div>
    </div>

    <script>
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
            setTimeout(() => {
                document.getElementById('loginForm').dispatchEvent(new Event('submit'));
            }, 100);
        }

        document.getElementById('loginForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const role = document.getElementById('role').value;
            const loginBtn = document.getElementById('loginBtn');
            const messageDiv = document.getElementById('message');
            
            loginBtn.disabled = true;
            loginBtn.textContent = 'Logging in...';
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
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    
                    showMessage('Login successful!', 'success');
                    showUserInfo(data.user);
                    
                    document.getElementById('loginForm').style.display = 'none';
                    document.querySelector('.credentials').style.display = 'none';
                    document.querySelector('.quick-login').style.display = 'none';
                } else {
                    showMessage(data.message || data.error || 'Login failed', 'error');
                }
            } catch (error) {
                showMessage('Network error: ' + error.message, 'error');
            } finally {
                loginBtn.disabled = false;
                loginBtn.textContent = 'Login';
            }
        });

        function showMessage(message, type) {
            const messageDiv = document.getElementById('message');
            messageDiv.innerHTML = '<div class="message ' + type + '">' + message + '</div>';
        }

        function showUserInfo(user) {
            const userInfoDiv = document.getElementById('userInfo');
            const userDetailsDiv = document.getElementById('userDetails');
            
            userDetailsDiv.innerHTML = \`
                <div class="info-row">
                    <span class="info-label">Name:</span> \${user.name}
                </div>
                <div class="info-row">
                    <span class="info-label">Email:</span> \${user.email}
                </div>
                <div class="info-row">
                    <span class="info-label">Role:</span> \${user.role}
                </div>
                <div class="info-row">
                    <span class="info-label">Department:</span> \${user.department || 'N/A'}
                </div>
                <div class="info-row">
                    <span class="info-label">Permissions:</span> \${user.permissions.join(', ')}
                </div>
            \`;
            
            userInfoDiv.style.display = 'block';
        }

        function logout() {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            document.getElementById('userInfo').style.display = 'none';
            document.getElementById('loginForm').style.display = 'block';
            document.querySelector('.credentials').style.display = 'block';
            document.querySelector('.quick-login').style.display = 'flex';
            document.getElementById('message').innerHTML = '';
            document.getElementById('loginForm').reset();
            
            showMessage('Logged out successfully', 'success');
        }

        // Check if already logged in
        window.onload = function() {
            const token = localStorage.getItem('token');
            const user = localStorage.getItem('user');
            
            if (token && user) {
                try {
                    const userData = JSON.parse(user);
                    showUserInfo(userData);
                    document.getElementById('loginForm').style.display = 'none';
                    document.querySelector('.credentials').style.display = 'none';
                    document.querySelector('.quick-login').style.display = 'none';
                } catch (e) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            }
        };
    </script>
</body>
</html>
`;

// Create clean server
const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // Serve clean login page
    if (req.url === '/' || req.url === '/login') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(cleanLoginPage);
        return;
    }
    
    // Proxy API requests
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
        
        proxyReq.on('error', () => {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
                success: false, 
                message: 'Backend not available' 
            }));
        });
        
        req.pipe(proxyReq);
        return;
    }
    
    // 404
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 - Not Found</h1><p><a href="/login">Go to Login</a></p>');
});

// Start clean server
const PORT = 3002;
server.listen(PORT, () => {
    console.log('CLEAN LOGIN SERVER - GLITCH FREE');
    console.log('=====================================');
    console.log('Server running on: http://localhost:' + PORT);
    console.log('');
    console.log('This is a clean, simple login page');
    console.log('without any glitches or complex code.');
    console.log('');
    console.log('Features:');
    console.log(' - Simple, clean interface');
    console.log(' - Quick login buttons');
    console.log(' - No animations or complex CSS');
    console.log(' - Reliable form submission');
    console.log(' - Clear error messages');
    console.log('');
    console.log('TO USE:');
    console.log('1. Open browser');
    console.log('2. Go to: http://localhost:' + PORT);
    console.log('3. Click quick login or enter credentials');
    console.log('');
    console.log('This should resolve any glitches!');
});

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        server.listen(PORT + 1);
    } else {
        console.error('Server error:', error);
    }
});
