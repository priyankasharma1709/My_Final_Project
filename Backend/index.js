// Express backend for 24/7 Message Hut (Node.js + MySQL)
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Log environment variables to verify they're loaded
console.log('Environment variables loaded:');
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASS:', process.env.DB_PASS ? 'Set' : 'Not set');
console.log('CLOUDINARY_CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME);
console.log('CLOUDINARY_API_KEY:', process.env.CLOUDINARY_API_KEY ? 'Set' : 'Not set');

const express = require('express');
const cors = require('cors');
const app = express();
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const friendRoutes = require('./routes/friends');
const messageRoutes = require('./routes/messages');

// Try to import image routes with error handling
let imageRoutes;
try {
  imageRoutes = require('./routes/images');
  console.log('✅ Image routes imported successfully');
} catch (error) {
  console.error('❌ Error importing image routes:', error.message);
}

const { sequelize } = require('./models');

// Import all models after sequelize is initialized
const User = require('./models/User');
const Message = require('./models/Message');
const Friend = require('./models/Friend');

// Define associations
User.hasMany(Message, { foreignKey: 'fromUserId', as: 'sentMessages' });
User.hasMany(Message, { foreignKey: 'toUserId', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'fromUserId', as: 'sender' });
Message.belongsTo(User, { foreignKey: 'toUserId', as: 'receiver' });

User.hasMany(Friend, { foreignKey: 'userId', as: 'friends' });
User.hasMany(Friend, { foreignKey: 'friendId', as: 'friendOf' });
Friend.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Friend.belongsTo(User, { foreignKey: 'friendId', as: 'friend' });

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/messages', messageRoutes);

// Register image routes if imported successfully
if (imageRoutes) {
  app.use('/api/images', imageRoutes);
  console.log('✅ Image routes registered at /api/images');
} else {
  console.log('❌ Image routes not registered due to import error');
}

app.get('/', (req, res) => res.send('API running with file upload support'));

// Test database connection endpoint
app.get('/api/test-db', async (req, res) => {
  try {
    await sequelize.authenticate();
    const User = require('./models/User');
    const userCount = await User.count();
    res.json({ 
      success: true, 
      message: 'Database connection working',
      userCount,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Database connection failed',
      error: error.message 
    });
  }
});

const PORT = process.env.PORT || 5000;

// Test database connection first
async function testDatabaseConnection() {
  try {
    // Debug: Check if password is actually being used
    const password = process.env.DB_PASS;
    console.log('Testing connection with password length:', password ? password.length : 0);
    console.log('Password starts with:', password ? password.substring(0, 3) + '***' : 'NONE');
    
    // Test Sequelize first
    try {
      await sequelize.authenticate();
      console.log('✅ Sequelize connection established successfully');
      return true;
    } catch (sequelizeError) {
      console.log('⚠️ Sequelize connection failed, trying direct MySQL...');
      
      // Fallback to direct MySQL connection which we know works
      const mysql = require('mysql2/promise');
      const directConnection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASS,
        database: process.env.DB_NAME || 'message_hut'
      });
      await directConnection.execute('SELECT 1 as test');
      await directConnection.end();
      console.log('✅ Direct MySQL connection working (Sequelize bypass mode)');
      global.useDirectMySQL = true; // Flag for other parts of the app
      return true;
    }
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    
    // Try alternative MySQL authentication method
    try {
      console.log('Trying alternative MySQL connection method...');
      const mysql = require('mysql2/promise');
      
      // Try multiple connection configurations
      const connectionConfigs = [
        {
          host: 'localhost',
          user: 'root',
          password: process.env.DB_PASS,
          database: 'message_hut',
          authPlugins: {
            mysql_native_password: () => () => Buffer.alloc(0),
            caching_sha2_password: () => () => Buffer.alloc(0)
          }
        },
        {
          host: 'localhost',
          user: 'root',
          password: process.env.DB_PASS,
          database: 'message_hut',
          ssl: false
        },
        {
          host: '127.0.0.1',
          user: 'root',
          password: process.env.DB_PASS,
          database: 'message_hut'
        }
      ];
      
      let connectionWorked = false;
      
      for (const config of connectionConfigs) {
        try {
          const altConnection = await mysql.createConnection(config);
          await altConnection.execute('SELECT 1 as test');
          await altConnection.end();
          console.log('✅ Alternative MySQL connection working!');
          connectionWorked = true;
          global.useDirectMySQL = true;
          break;
        } catch (configError) {
          console.log(`Config failed: ${configError.message}`);
          continue;
        }
      }
      
      if (connectionWorked) {
        global.mysqlWorking = true;
        return true;
      } else {
        throw new Error('All connection configurations failed');
      }
      
    } catch (altError) {
      console.log('Alternative method also failed:', altError.message);
      console.log('💡 Tip: Verify MySQL is running and credentials are correct');
      console.log('💡 Check if password has special characters that need escaping');
      console.log('💡 The API will still work for image uploads, but database operations may fail');
      return false;
    }
  }
}

// Start server with or without database
async function startServer() {
  const dbConnected = await testDatabaseConnection();
  
  if (dbConnected) {
    try {
      await sequelize.sync({ force: false, alter: false });
      console.log('✅ Database synced successfully');
    } catch (syncError) {
      console.log('⚠️ Database sync failed, but connection works:', syncError.message);
    }
  }
  
  app.listen(PORT, () => {
    console.log(`✅ Server started on port ${PORT}`);
    console.log(`Database status: ${dbConnected ? '✅ Connected' : '❌ Disconnected'}`);
    console.log(`Image uploads: ${imageRoutes ? '✅ Enabled' : '❌ Disabled'}`);
  });
}

startServer();
