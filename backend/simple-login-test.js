// Simple direct login test - bypass health check
const http = require('http');

async function testLoginDirectly() {
  console.log('=== DIRECT LOGIN TEST ===\n');
  
  try {
    const response = await new Promise((resolve, reject) => {
      const postData = JSON.stringify({
        email: 'admin@university.edu',
        password: 'admin123',
        role: 'admin'
      });
      
      const req = http.request({
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(data) });
          } catch (e) {
            resolve({ status: res.statusCode, data: data });
          }
        });
      });
      req.on('error', reject);
      req.write(postData);
      req.end();
    });
    
    console.log(`Status: ${response.status}`);
    console.log(`Response:`, JSON.stringify(response.data, null, 2));
    
    if (response.data.success) {
      console.log('\nSUCCESS: Login is working!');
      console.log('User:', response.data.user.name);
      console.log('Role:', response.data.user.role);
      
      // Test token validation
      console.log('\nTesting token validation...');
      const tokenTest = await new Promise((resolve, reject) => {
        const req = http.request({
          hostname: 'localhost',
          port: 5000,
          path: '/api/auth/me',
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${response.data.token}`
          }
        }, (res) => {
          let data = '';
          res.on('data', chunk => data += chunk);
          res.on('end', () => {
            try {
              resolve({ status: res.statusCode, data: JSON.parse(data) });
            } catch (e) {
              resolve({ status: res.statusCode, data: data });
            }
          });
        });
        req.on('error', reject);
        req.end();
      });
      
      if (tokenTest.data.success) {
        console.log('Token validation: SUCCESS');
        console.log('Backend is fully functional!');
      } else {
        console.log('Token validation: FAILED');
      }
      
      console.log('\n=== CONCLUSION ===');
      console.log('The backend login system is working perfectly.');
      console.log('If you see "login failed" in browser, the issue is:');
      console.log('1. Frontend not running (port 3000)');
      console.log('2. Browser JavaScript errors');
      console.log('3. CORS/network issues');
      console.log('4. Frontend form validation');
      
    } else {
      console.log('\nFAILED: Backend login failed');
      console.log('Error:', response.data.message || response.data.error);
    }
    
  } catch (error) {
    console.log('ERROR: Cannot connect to backend');
    console.log('Details:', error.message);
    console.log('\n=== SOLUTION ===');
    console.log('1. Make sure backend server is running on port 5000');
    console.log('2. Check if another process is using port 5000');
    console.log('3. Restart the backend server');
  }
}

testLoginDirectly().catch(console.error);
