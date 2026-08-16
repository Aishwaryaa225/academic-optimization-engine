// Debug the auth middleware to see what's happening
const http = require('http');

async function debugAuthMiddleware() {
  console.log('=== DEBUGGING AUTH MIDDLEWARE ===');
  console.log('Testing if authorize middleware is working properly\n');
  
  // Test student trying to create course
  console.log('Testing student course creation...');
  
  try {
    // First login as student
    const loginResponse = await new Promise((resolve, reject) => {
      const postData = JSON.stringify({
        email: 'student@university.edu',
        password: 'student123',
        role: 'student'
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
    
    if (loginResponse.data.success) {
      const token = loginResponse.data.token;
      console.log('Student login successful, got token');
      
      // Test student course creation
      const courseResponse = await new Promise((resolve, reject) => {
        const postData = JSON.stringify({
          name: 'Test Course by Student',
          code: 'STUDENT_DEBUG' + Date.now(),
          description: 'This should be blocked',
          credits: 3,
          faculty_id: 2,
          room: 'Room 101',
          schedule: 'Mon-Wed-Fri 10:00-11:00'
        });
        
        const req = http.request({
          hostname: 'localhost',
          port: 5000,
          path: '/api/courses',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token,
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
      
      console.log('Course creation response:');
      console.log('Status:', courseResponse.status);
      console.log('Data:', JSON.stringify(courseResponse.data, null, 2));
      
      if (courseResponse.status === 403) {
        console.log('SUCCESS: Student is properly blocked from creating courses');
      } else if (courseResponse.status === 201) {
        console.log('ISSUE: Student is NOT blocked from creating courses');
        console.log('The authorize middleware is not working!');
      } else {
        console.log('Other error occurred');
      }
      
    } else {
      console.log('Student login failed');
    }
    
  } catch (error) {
    console.log('Error:', error.message);
  }
}

debugAuthMiddleware().catch(console.error);
