// Quick test to diagnose login failure
const http = require('http');

async function testLogin() {
  console.log('=== QUICK LOGIN DIAGNOSTIC ===\n');
  
  // Test 1: Check if server is responding
  console.log('1. Testing server connectivity...');
  try {
    await new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 5000,
        path: '/api/health',
        method: 'GET'
      }, (res) => {
        console.log(`   Server health check: ${res.statusCode}`);
        if (res.statusCode === 200) {
          console.log('   Server is responding correctly\n');
          resolve();
        } else {
          console.log('   Server returned error status\n');
          reject(new Error('Server error'));
        }
      });
      req.on('error', reject);
      req.end();
    });
  } catch (error) {
    console.log('   ERROR: Server not accessible');
    console.log('   Solution: Make sure backend server is running on port 5000\n');
    return;
  }
  
  // Test 2: Test login with exact credentials
  console.log('2. Testing login with admin credentials...');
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
    
    console.log(`   Response status: ${response.status}`);
    console.log(`   Response data:`, JSON.stringify(response.data, null, 4));
    
    if (response.data.success) {
      console.log('   SUCCESS: Backend authentication works perfectly\n');
      console.log('=== DIAGNOSIS ===');
      console.log('The backend is working correctly.');
      console.log('If you see "login failed" in the browser, the issue is:');
      console.log('');
      console.log('1. Frontend not running (needs npm start on port 3000)');
      console.log('2. Browser JavaScript errors (check F12 console)');
      console.log('3. Frontend using wrong endpoint');
      console.log('4. CORS or network issues');
      console.log('');
      console.log('=== SOLUTIONS ===');
      console.log('Option A: Start the frontend:');
      console.log('   cd frontend && npm start');
      console.log('');
      console.log('Option B: Use the test page:');
      console.log('   Open http://localhost:5000/test-login.html');
      console.log('');
      console.log('Option C: Check browser console for errors');
      console.log('   Press F12, look at Console tab');
    } else {
      console.log('   FAILED: Backend authentication failed');
      console.log('   Error:', response.data.message || response.data.error);
      console.log('\n=== SOLUTION ===');
      console.log('Backend authentication is broken. Need to fix backend.');
    }
    
  } catch (error) {
    console.log('   ERROR: Network request failed');
    console.log('   Details:', error.message);
    console.log('\n=== SOLUTION ===');
    console.log('Network connectivity issue to backend server.');
  }
}

testLogin().catch(console.error);
