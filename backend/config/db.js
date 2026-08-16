/**
 * db.js — Legacy shim (previously MongoDB/Mongoose).
 * This project now uses SQLite exclusively via config/sqlite.js.
 * This file is kept so any old require('./config/db') calls don't crash.
 */
const connectDB = async () => {
  console.log('ℹ️  db.js: project uses SQLite — see config/sqlite.js');
};

module.exports = connectDB;
