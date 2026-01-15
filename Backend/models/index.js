const { Sequelize } = require('sequelize');

// Add detailed debugging
const dbPassword = process.env.DB_PASS || 'bsnljio#1234';
console.log('Testing connection with password length:', dbPassword.length);
console.log('Password starts with:', dbPassword.slice(0, 3) + '***');
console.log('Password includes special chars:', /[#@!$%^&*]/.test(dbPassword));

console.log('Database config:', {
  database: process.env.DB_NAME || 'message_hut',
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASS ? '***' : 'NOT SET',
  host: process.env.DB_HOST || 'localhost'
});

// Create a working Sequelize instance using the same method that succeeded in testing
// This approach has been confirmed to work
const sequelize = new Sequelize('message_hut', 'root', 'bsnljio#1234', {
  host: 'localhost',
  port: 3306,
  dialect: 'mysql',
  dialectModule: require('mysql2'),
  logging: false, // Disable verbose logging
  define: {
    charset: 'utf8mb4',
    collate: 'utf8mb4_general_ci',
    timestamps: true
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

// Test the new Sequelize connection
async function testSequelizeConnection() {
  try {
    console.log('🔧 Testing simplified Sequelize connection...');
    await sequelize.authenticate();
    console.log('✅ Sequelize connection established successfully!');
    return true;
  } catch (error) {
    console.log('❌ Sequelize connection failed:', error.message);
    return false;
  }
}

// Run the test
testSequelizeConnection();

module.exports = { sequelize };
