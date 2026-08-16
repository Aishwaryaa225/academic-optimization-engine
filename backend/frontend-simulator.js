// Frontend simulator - tests login exactly like the React app would
const http = require('http');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Simulate the exact API call that the frontend makes
function simulateFrontendLogin(email, password, role) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({ email, password, role });
    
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
          resolve({ status: res.statusCode, data: parsedData });
        } catch (error) {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Simulate the AuthContext login function
async function simulateAuthContextLogin(email, password, role) {
  console.log(`\n=== Simulating Frontend Login ===`);
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
  console.log(`Role: ${role}`);
  console.log(`Making API call to: http://localhost:5000/api/auth/login`);
  
  try {
    // This is exactly what the frontend AuthContext does
    const response = await simulateFrontendLogin(email, password, role);
    
    console.log(`\nAPI Response Status: ${response.status}`);
    console.log(`API Response Data:`, JSON.stringify(response.data, null, 2));
    
    if (response.data.success) {
      const { token, user } = response.data;
      console.log(`\nSUCCESS: Login successful!`);
      console.log(`User: ${user.name} (${user.email})`);
      console.log(`Role: ${user.role}`);
      console.log(`Permissions: ${user.permissions.join(', ')}`);
      console.log(`Token: ${token.substring(0, 30)}...`);
      
      // Simulate storing in localStorage
      console.log(`\nStoring token and user data in localStorage...`);
      console.log(`(In real app, this would be stored in browser localStorage)`);
      
      return { success: true, user, token };
    } else {
      console.log(`\nFAILED: Login failed`);
      console.log(`Error: ${response.data.error || response.data.message || 'Unknown error'}`);
      return { 
        success: false, 
        error: response.data.error || response.data.message || 'Invalid credentials' 
      };
    }
  } catch (error) {
    console.log(`\nERROR: Network or server error`);
    console.log(`Error details: ${error.message}`);
    return { 
      success: false, 
      error: error.message || 'Login failed' 
    };
  }
}

// Test with fallback authentication (like the real frontend)
async function simulateFrontendLoginWithFallback(email, password, role) {
  console.log(`\n=== Testing with Fallback Authentication ===`);
  
  try {
    // First try backend
    const response = await simulateFrontendLogin(email, password, role);
    
    if (response.data.success) {
      console.log(`Backend authentication: SUCCESS`);
      return response.data;
    }
  } catch (error) {
    console.log(`Backend authentication: FAILED - ${error.message}`);
    console.log(`Trying fallback authentication...`);
  }
  
  // Fallback to mock authentication (like the real AuthContext)
  console.log(`Using mock authentication fallback...`);
  
  const mockUsers = {
    'admin@university.edu': {
      id: 1,
      email: 'admin@university.edu',
      name: 'Admin User',
      role: 'admin',
      department: 'Administration',
      permissions: ['send_notifications', 'mark_attendance', 'view_reports', 'manage_system']
    },
    'faculty@university.edu': {
      id: 2,
      email: 'faculty@university.edu',
      name: 'Dr. Sarah Johnson',
      role: 'faculty',
      department: 'Computer Science',
      permissions: ['send_notifications', 'mark_attendance', 'view_reports', 'manage_system', 'allocate_rooms', 'manage_students', 'manage_courses', 'manage_faculty', 'manage_database']
    },
    'student@university.edu': {
      id: 3,
      email: 'student@university.edu',
      name: 'John Doe',
      role: 'student',
      department: 'Computer Science',
      permissions: ['view_attendance', 'receive_notifications']
    }
  };
  
  const mockUser = mockUsers[email];
  
  if (mockUser && mockUser.role === role) {
    const validPasswords = {
      'admin@university.edu': 'admin123',
      'faculty@university.edu': 'faculty123',
      'student@university.edu': 'student123'
    };
    
    if (validPasswords[email] === password) {
      console.log(`Fallback authentication: SUCCESS`);
      return {
        success: true,
        token: 'mock_token_' + Date.now(),
        user: mockUser
      };
    }
  }
  
  console.log(`Fallback authentication: FAILED`);
  return { 
    success: false, 
    error: 'Invalid credentials. Please check your email, password, and role.' 
  };
}

async function promptForCredentials() {
  return new Promise((resolve) => {
    console.log('\n=== Frontend Login Simulator ===');
    console.log('This simulates exactly how the React frontend would login.');
    console.log('\nTest Credentials:');
    console.log('1. Admin: admin@university.edu / admin123 / admin');
    console.log('2. Faculty: faculty@university.edu / faculty123 / faculty');
    console.log('3. Student: student@university.edu / student123 / student');
    console.log('4. Custom: Enter your own credentials');
    
    rl.question('\nSelect option (1-4): ', (option) => {
      let email, password, role;
      
      switch(option.trim()) {
        case '1':
          email = 'admin@university.edu';
          password = 'admin123';
          role = 'admin';
          break;
        case '2':
          email = 'faculty@university.edu';
          password = 'faculty123';
          role = 'faculty';
          break;
        case '3':
          email = 'student@university.edu';
          password = 'student123';
          role = 'student';
          break;
        case '4':
          rl.question('Email: ', (e) => {
            email = e;
            rl.question('Password: ', (p) => {
              password = p;
              rl.question('Role (admin/faculty/student): ', (r) => {
                role = r;
                resolve({ email, password, role });
              });
            });
          });
          return;
        default:
          console.log('Invalid option. Using admin credentials.');
          email = 'admin@university.edu';
          password = 'admin123';
          role = 'admin';
      }
      
      resolve({ email, password, role });
    });
  });
}

async function main() {
  console.log('Frontend Login Simulator');
  console.log('========================');
  console.log('This tool simulates the exact login process of the React frontend.');
  console.log('It will help identify why "invalid login" is still appearing.\n');
  
  try {
    const { email, password, role } = await promptForCredentials();
    
    // Test 1: Direct backend authentication
    const result1 = await simulateAuthContextLogin(email, password, role);
    
    if (!result1.success) {
      // Test 2: With fallback authentication
      const result2 = await simulateFrontendLoginWithFallback(email, password, role);
      
      if (result2.success) {
        console.log(`\n=== SOLUTION ===`);
        console.log(`The login works with fallback authentication!`);
        console.log(`This means the frontend is working but the backend connection is failing.`);
        console.log(`Possible causes:`);
        console.log(`1. Frontend can't reach backend (network issues)`);
        console.log(`2. CORS issues`);
        console.log(`3. Frontend proxy configuration issues`);
        console.log(`4. Browser security policies`);
      } else {
        console.log(`\n=== DIAGNOSIS ===`);
        console.log(`Both backend and fallback authentication failed.`);
        console.log(`The issue is in the frontend logic or credentials.`);
      }
    } else {
      console.log(`\n=== DIAGNOSIS ===`);
      console.log(`Backend authentication is working perfectly!`);
      console.log(`If you're still seeing "invalid login" in the browser, the issue is:`);
      console.log(`1. Frontend JavaScript errors`);
      console.log(`2. Frontend form validation issues`);
      console.log(`3. Frontend state management issues`);
      console.log(`4. Browser caching or localStorage issues`);
    }
    
  } catch (error) {
    console.log(`Simulator error: ${error.message}`);
  } finally {
    rl.close();
  }
}

main().catch(console.error);
