// Comprehensive test to identify login issues
const http = require('http');

// Test 1: Direct API call (what we know works)
async function testDirectAPI() {
  console.log('=== TEST 1: Direct API Call ===');
  
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      email: 'admin@university.edu',
      password: 'admin123',
      role: 'admin'
    });
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          console.log('Status:', res.statusCode);
          console.log('Response:', JSON.stringify(parsedData, null, 2));
          resolve({ success: parsedData.success, data: parsedData });
        } catch (error) {
          console.log('Parse Error:', error.message);
          resolve({ success: false, error: 'Parse error' });
        }
      });
    });

    req.on('error', (error) => {
      console.log('Request Error:', error.message);
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Test 2: Simulate browser-like request (with Origin header)
async function testBrowserLikeRequest() {
  console.log('\n=== TEST 2: Browser-like Request (with Origin) ===');
  
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      email: 'admin@university.edu',
      password: 'admin123',
      role: 'admin'
    });
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        'Origin': 'http://localhost:3000', // Simulate browser
        'Referer': 'http://localhost:3000/login'
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          console.log('Status:', res.statusCode);
          console.log('Response:', JSON.stringify(parsedData, null, 2));
          resolve({ success: parsedData.success, data: parsedData });
        } catch (error) {
          console.log('Parse Error:', error.message);
          resolve({ success: false, error: 'Parse error' });
        }
      });
    });

    req.on('error', (error) => {
      console.log('Request Error:', error.message);
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Test 3: Test wrong credentials
async function testWrongCredentials() {
  console.log('\n=== TEST 3: Wrong Credentials ===');
  
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      email: 'admin@university.edu',
      password: 'wrongpassword',
      role: 'admin'
    });
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          console.log('Status:', res.statusCode);
          console.log('Response:', JSON.stringify(parsedData, null, 2));
          resolve({ success: parsedData.success, data: parsedData });
        } catch (error) {
          console.log('Parse Error:', error.message);
          resolve({ success: false, error: 'Parse error' });
        }
      });
    });

    req.on('error', (error) => {
      console.log('Request Error:', error.message);
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Test 4: Test missing role
async function testMissingRole() {
  console.log('\n=== TEST 4: Missing Role ===');
  
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      email: 'admin@university.edu',
      password: 'admin123'
      // Missing role
    });
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          console.log('Status:', res.statusCode);
          console.log('Response:', JSON.stringify(parsedData, null, 2));
          resolve({ success: parsedData.success, data: parsedData });
        } catch (error) {
          console.log('Parse Error:', error.message);
          resolve({ success: false, error: 'Parse error' });
        }
      });
    });

    req.on('error', (error) => {
      console.log('Request Error:', error.message);
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Test 5: Test wrong endpoint
async function testWrongEndpoint() {
  console.log('\n=== TEST 5: Wrong Endpoint ===');
  
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      email: 'admin@university.edu',
      password: 'admin123',
      role: 'admin'
    });
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/auth/login', // Wrong endpoint (missing /api)
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          console.log('Status:', res.statusCode);
          console.log('Response:', JSON.stringify(parsedData, null, 2));
          resolve({ success: parsedData.success, data: parsedData });
        } catch (error) {
          console.log('Parse Error:', error.message);
          resolve({ success: false, error: 'Parse error' });
        }
      });
    });

    req.on('error', (error) => {
      console.log('Request Error:', error.message);
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

async function runAllTests() {
  console.log('Running Comprehensive Login Tests...\n');
  
  try {
    const test1 = await testDirectAPI();
    const test2 = await testBrowserLikeRequest();
    const test3 = await testWrongCredentials();
    const test4 = await testMissingRole();
    const test5 = await testWrongEndpoint();
    
    console.log('\n=== SUMMARY ===');
    console.log('Test 1 (Direct API):', test1.success ? 'PASS' : 'FAIL');
    console.log('Test 2 (Browser-like):', test2.success ? 'PASS' : 'FAIL');
    console.log('Test 3 (Wrong creds):', !test3.success ? 'PASS' : 'FAIL');
    console.log('Test 4 (Missing role):', !test4.success ? 'PASS' : 'FAIL');
    console.log('Test 5 (Wrong endpoint):', !test5.success ? 'PASS' : 'FAIL');
    
    console.log('\n=== DIAGNOSIS ===');
    if (test1.success && test2.success) {
      console.log('Backend API is working correctly');
      console.log('The issue is likely in the frontend:');
      console.log('1. Frontend not running');
      console.log('2. Frontend JavaScript errors');
      console.log('3. Frontend using wrong endpoint');
      console.log('4. Frontend form validation issues');
      console.log('5. Browser network issues');
    } else {
      console.log('Backend API has issues - need to fix backend first');
    }
    
  } catch (error) {
    console.log('Test suite error:', error.message);
  }
}

runAllTests().catch(console.error);
