// Test MySQL connection directly
require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  console.log('Testing MySQL connection...');
  console.log('DB_PASS from env:', process.env.DB_PASS);
  console.log('Password length:', process.env.DB_PASS ? process.env.DB_PASS.length : 0);
  console.log('Password preview:', process.env.DB_PASS ? process.env.DB_PASS.substring(0, 3) + '***' + process.env.DB_PASS.slice(-1) : 'NOT SET');
  
  const configs = [
    {
      name: 'Standard connection',
      config: {
        host: 'localhost',
        user: 'root',
        password: process.env.DB_PASS,
        database: 'message_hut'
      }
    },
    {
      name: 'Try empty password',
      config: {
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'message_hut'
      }
    },
    {
      name: 'Try without password field',
      config: {
        host: 'localhost',
        user: 'root',
        database: 'message_hut'
      }
    }
  ];
  
  for (const { name, config } of configs) {
    try {
      console.log(`\nTrying: ${name}`);
      const connection = await mysql.createConnection(config);
      await connection.execute('SELECT 1 as test');
      console.log('✅ SUCCESS!');
      await connection.end();
      return true;
    } catch (error) {
      console.log('❌ FAILED:', error.message);
    }
  }
  
  return false;
}

testConnection().then((success) => {
  console.log(`\nOverall result: ${success ? 'SUCCESS' : 'FAILED'}`);
  process.exit(success ? 0 : 1);
});
