// Login server on port 3000
const http = require('http');

// Clean login page for port 3000
const port3000Login = `
<!DOCTYPE html>
<html>
<head>
    <title>Academic Engine - Login</title>
    <style>
        body { font-family: Arial, sans-serif; background: #f5f5f5; margin: 0; padding: 20px; }
        .container { max-width: 400px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h2 { text-align: center; color: #800020; margin-bottom: 20px; }
        .form-group { margin-bottom: 15px; }
        label { display: block; margin-bottom: 5px; color: #333; font-weight: bold; }
        input, select { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
        button { width: 100%; padding: 12px; background: #800020; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 16px; font-weight: bold; }
        button:hover { background: #600018; }
        button:disabled { background: #ccc; cursor: not-allowed; }
        .msg { padding: 10px; margin-bottom: 15px; border-radius: 4px; text-align: center; }
        .success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
        .error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
        .creds { background: #e7f3ff; padding: 15px; margin-bottom: 20px; border-radius: 4px; font-size: 12px; }
        .creds h4 { margin: 0 0 10px 0; color: #0066cc; }
        .creds p { margin: 5px 0; color: #333; }
        .hidden { display: none; }
        .user-info { background: #e8f5e8; padding: 20px; border-radius: 4px; margin-top: 20px; }
        .user-info h3 { margin: 0 0 15px 0; color: #155724; }
        .info-row { margin: 8px 0; font-size: 14px; }
        .info-label { font-weight: bold; color: #333; }
        .logout-btn { background: #dc3545; color: white; border: none; padding: 8px 16px; border-radius: 3px; cursor: pointer; margin-top: 15px; }
        .logout-btn:hover { background: #c82333; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Academic Engine Login</h2>
        
        <div class="creds">
            <h4>Test Credentials:</h4>
            <p><strong>Admin:</strong> admin@university.edu / admin123</p>
            <p><strong>Faculty:</strong> faculty@university.edu / faculty123</p>
            <p><strong>Student:</strong> student@university.edu / student123</p>
        </div>
        
        <div id="msg" class="msg"></div>
        
        <form id="loginForm">
            <div class="form-group">
                <label for="email">Email:</label>
                <input type="email" id="email" name="email" placeholder="Enter your email" required>
            </div>
            
            <div class="form-group">
                <label for="password">Password:</label>
                <input type="password" id="password" name="password" placeholder="Enter your password" required>
            </div>
            
            <div class="form-group">
                <label for="role">Role:</label>
                <select id="role" name="role" required>
                    <option value="">Select Role</option>
                    <option value="admin">Administrator</option>
                    <option value="faculty">Faculty</option>
                    <option value="student">Student</option>
                </select>
            </div>
            
            <button type="submit" id="loginBtn">Login</button>
        </form>
        
        <div id="userInfo" class="user-info hidden">
            <h3>Login Successful!</h3>
            <div id="userDetails"></div>
            <button class="logout-btn" onclick="logout()">Logout</button>
        </div>
    </div>

    <script>
        function showMsg(msg, type) {
            const msgDiv = document.getElementById('msg');
            msgDiv.innerHTML = '<div class="' + type + '">' + msg + '</div>';
            setTimeout(() => {
                msgDiv.innerHTML = '';
            }, 5000);
        }

        function showUserInfo(user) {
            const userDetailsDiv = document.getElementById('userDetails');
            userDetailsDiv.innerHTML = 
                '<div class="info-row"><span class="info-label">Name:</span> ' + user.name + '</div>' +
                '<div class="info-row"><span class="info-label">Email:</span> ' + user.email + '</div>' +
                '<div class="info-row"><span class="info-label">Role:</span> ' + user.role + '</div>' +
                '<div class="info-row"><span class="info-label">Department:</span> ' + (user.department || 'N/A') + '</div>' +
                '<div class="info-row"><span class="info-label">Permissions:</span> ' + user.permissions.join(', ') + '</div>';
            
            document.getElementById('userInfo').classList.remove('hidden');
            document.getElementById('loginForm').classList.add('hidden');
            document.querySelector('.creds').classList.add('hidden');
        }

        function logout() {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            document.getElementById('userInfo').classList.add('hidden');
            document.getElementById('loginForm').classList.remove('hidden');
            document.querySelector('.creds').classList.remove('hidden');
            document.getElementById('loginForm').reset();
            
            showMsg('Logged out successfully', 'success');
        }

        document.getElementById('loginForm').onsubmit = async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const role = document.getElementById('role').value;
            const loginBtn = document.getElementById('loginBtn');
            
            loginBtn.disabled = true;
            loginBtn.textContent = 'Logging in...';
            showMsg('Attempting login...', '');
            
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
                    
                    showMsg('Login successful! Welcome ' + data.user.name, 'success');
                    showUserInfo(data.user);
                } else {
                    showMsg(data.message || data.error || 'Login failed. Please check your credentials.', 'error');
                }
            } catch (error) {
                showMsg('Network error: ' + error.message + '. Please check if the backend server is running.', 'error');
            } finally {
                loginBtn.disabled = false;
                loginBtn.textContent = 'Login';
            }
        };

        // Check if user is already logged in
        window.onload = function() {
            const token = localStorage.getItem('token');
            const user = localStorage.getItem('user');
            
            if (token && user) {
                try {
                    const userData = JSON.parse(user);
                    showUserInfo(userData);
                    showMsg('Welcome back, ' + userData.name + '!', 'success');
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

// Create server for port 3000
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
    
    // Serve login page
    if (req.url === '/' || req.url === '/login') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(port3000Login);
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

// Start server on port 3000
const PORT = 3000;
server.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log('LOGIN SERVER ON PORT 3000');
    console.log('='.repeat(50));
    console.log('Server running: http://localhost:' + PORT);
    console.log('Login page: http://localhost:' + PORT + '/login');
    console.log('');
    console.log('This is the standard port 3000 login server!');
    console.log('');
    console.log('CREDENTIALS:');
    console.log(' - Admin: admin@university.edu / admin123');
    console.log(' - Faculty: faculty@university.edu / faculty123');
    console.log(' - Student: student@university.edu / student123');
    console.log('');
    console.log('BACKEND SERVER REQUIRED:');
    console.log('Make sure backend is running on port 5000');
    console.log('');
    console.log('USE THIS URL:');
    console.log('http://localhost:3000');
});

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.log('Port 3000 is already in use. Trying port 3004...');
        server.listen(3004);
    } else {
        console.error('Server error:', error);
    }
});
