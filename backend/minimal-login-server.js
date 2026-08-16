// Ultra-minimal login server - no glitches possible
const http = require('http');

// Absolute minimal login page
const minimalLogin = `
<!DOCTYPE html>
<html>
<head>
    <title>Login</title>
    <style>
        body { font-family: Arial; background: #f0f0f0; padding: 20px; }
        .container { max-width: 400px; margin: 0 auto; background: white; padding: 20px; border: 1px solid #ccc; }
        input, select, button { width: 100%; padding: 8px; margin: 5px 0; border: 1px solid #ccc; }
        button { background: #800020; color: white; cursor: pointer; }
        .msg { padding: 10px; margin: 10px 0; text-align: center; }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        .creds { background: #e7f3ff; padding: 10px; margin: 10px 0; font-size: 12px; }
        .hidden { display: none; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Academic Engine Login</h2>
        
        <div class="creds">
            <strong>Test Credentials:</strong><br>
            Admin: admin@university.edu / admin123<br>
            Faculty: faculty@university.edu / faculty123<br>
            Student: student@university.edu / student123
        </div>
        
        <div id="msg" class="msg"></div>
        
        <form id="loginForm">
            <input type="email" id="email" placeholder="Email" required>
            <input type="password" id="password" placeholder="Password" required>
            <select id="role" required>
                <option value="">Select Role</option>
                <option value="admin">Admin</option>
                <option value="faculty">Faculty</option>
                <option value="student">Student</option>
            </select>
            <button type="submit">Login</button>
        </form>
        
        <div id="userInfo" class="hidden">
            <h3>Login Successful!</h3>
            <div id="userDetails"></div>
            <button onclick="logout()">Logout</button>
        </div>
    </div>

    <script>
        function showMsg(msg, type) {
            document.getElementById('msg').innerHTML = '<div class="' + type + '">' + msg + '</div>';
        }

        function showUserInfo(user) {
            document.getElementById('userDetails').innerHTML = 
                '<p><strong>Name:</strong> ' + user.name + 
                '<br><strong>Email:</strong> ' + user.email + 
                '<br><strong>Role:</strong> ' + user.role + 
                '<br><strong>Department:</strong> ' + (user.department || 'N/A') + 
                '<br><strong>Permissions:</strong> ' + user.permissions.join(', ') + '</p>';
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
            showMsg('Logged out', 'success');
        }

        document.getElementById('loginForm').onsubmit = async function(e) {
            e.preventDefault();
            showMsg('Logging in...', '');
            
            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: document.getElementById('email').value,
                        password: document.getElementById('password').value,
                        role: document.getElementById('role').value
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    showMsg('Login successful!', 'success');
                    showUserInfo(data.user);
                } else {
                    showMsg(data.message || data.error || 'Login failed', 'error');
                }
            } catch (error) {
                showMsg('Network error: ' + error.message, 'error');
            }
        };

        // Check existing login
        window.onload = function() {
            const user = localStorage.getItem('user');
            if (user) {
                try {
                    showUserInfo(JSON.parse(user));
                } catch (e) {
                    localStorage.clear();
                }
            }
        };
    </script>
</body>
</html>
`;

// Create ultra-minimal server
const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    if (req.url === '/' || req.url === '/login') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(minimalLogin);
        return;
    }
    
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
            res.end(JSON.stringify({ success: false, message: 'Backend error' }));
        });
        
        req.pipe(proxyReq);
        return;
    }
    
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404</h1><p><a href="/login">Login</a></p>');
});

// Start minimal server
const PORT = 3003;
server.listen(PORT, () => {
    console.log('ULTRA-MINIMAL LOGIN SERVER');
    console.log('==========================');
    console.log('Server: http://localhost:' + PORT);
    console.log('');
    console.log('This is the most basic, glitch-free login possible:');
    console.log('- Minimal HTML');
    console.log('- Simple CSS');
    console.log('- Basic JavaScript');
    console.log('- No animations');
    console.log('- No complex features');
    console.log('');
    console.log('USE THIS FOR GLITCH-FREE LOGIN:');
    console.log('http://localhost:' + PORT);
});

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        server.listen(PORT + 1);
    } else {
        console.error('Error:', error);
    }
});
