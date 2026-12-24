const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'real_estate_db',
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Test connection on initialization
pool.getConnection()
  .then(connection => {
    console.log(`✅ MySQL Pool connected successfully to database: ${process.env.DB_NAME || 'real_estate_db'}`);
    connection.release();
  })
  .catch(err => {
    console.error('❌ MySQL Pool connection error:', err.message);
  });

module.exports = pool;
