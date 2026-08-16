const { getAllQuery } = require('./config/sqlite');

async function checkUsers() {
  try {
    const users = await getAllQuery('SELECT id, name, email, role FROM users ORDER BY role, name');
    console.log('Users in database:');
    users.forEach(user => {
      console.log(`ID: ${user.id}, Name: ${user.name}, Email: ${user.email}, Role: ${user.role}`);
    });
  } catch (error) {
    console.error('Error checking users:', error);
  }
}

checkUsers();
