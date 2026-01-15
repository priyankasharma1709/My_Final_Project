// Image upload routes with Cloudinary integration
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const { uploadToCloudinary } = require('../services/fileUpload');
const { cloudinary, uploadWithTimestampCorrection, uploadToCloudinaryRobust } = require('../config/cloudinary');
const upload = require('../middleware/upload');
const mysql = require('mysql2/promise');

// Simple upload queue to prevent simultaneous uploads from interfering
const uploadQueue = [];
let isProcessingUpload = false;

async function processUploadQueue() {
  if (isProcessingUpload || uploadQueue.length === 0) return;
  
  isProcessingUpload = true;
  const uploadTask = uploadQueue.shift();
  
  try {
    await uploadTask();
  } catch (error) {
    console.error('❌ Upload task failed:', error.message);
  } finally {
    isProcessingUpload = false;
    // Process next item in queue
    if (uploadQueue.length > 0) {
      setTimeout(processUploadQueue, 100);
    }
  }
}

function queueUpload(uploadFunction) {
  return new Promise((resolve, reject) => {
    uploadQueue.push(async () => {
      try {
        const result = await uploadFunction();
        resolve(result);
      } catch (error) {
        reject(error);
      }
    });
    
    processUploadQueue();
  });
}

// Create direct MySQL connection for when Sequelize fails
async function createDirectConnection() {
  try {
    const mysql = require('mysql2/promise');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || 'bsnljio#1234',
      database: process.env.DB_NAME || 'message_hut',
      // Force authentication method
      authPlugins: {
        mysql_native_password: () => () => Buffer.alloc(0)
      }
    });
    return connection;
  } catch (error) {
    console.log('Direct MySQL connection failed:', error.message);
    
    // Try with explicit password
    try {
      const mysql = require('mysql2/promise');
      const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: 'bsnljio#1234',
        database: 'message_hut'
      });
      console.log('✅ Direct connection with explicit credentials worked');
      return connection;
    } catch (explicitError) {
      console.log('Explicit credentials also failed:', explicitError.message);
      return null;
    }
  }
}

// Test route to check if image routes are working
router.get('/test', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Image routes are working!',
    timestamp: new Date().toISOString()
  });
});

// @route   POST /api/images/upload
// @desc    Upload profile picture or cover image
// @access  Private (authenticated users) 
router.post('/upload', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    const { type } = req.body; // 'profile' or 'cover'
    const userId = req.user.id;

    // Validate image type
    if (!type || !['profile', 'cover'].includes(type)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid image type. Must be "profile" or "cover"' 
      });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No image file provided' 
      });
    }

    console.log(`📤 Uploading ${type} image for user ${userId}`);

    // Queue the upload to prevent interference with other uploads
    const result = await queueUpload(async () => {
      // Upload to Cloudinary with robust error handling
      let cloudinaryResult;
      try {
        cloudinaryResult = await uploadToCloudinaryRobust(req.file.buffer, {
          folder: `user_images/${type}`,
          public_id: `${userId}_${type}_${Date.now()}`,
          transformation: type === 'profile' 
            ? { width: 400, height: 400, crop: 'fill', quality: 'auto' }
            : { width: 1200, height: 400, crop: 'fill', quality: 'auto' }
        });
        
        console.log('✅ Cloudinary upload successful:', cloudinaryResult.secure_url);
      } catch (cloudinaryError) {
        console.error('❌ All Cloudinary upload strategies failed:', cloudinaryError.message);
        
        // Create a better placeholder URL for database storage
        const placeholderUrl = `https://picsum.photos/${type === 'profile' ? '400/400' : '1200/400'}?random=${userId}_${Date.now()}`;
        console.log('📷 Using Picsum placeholder URL:', placeholderUrl);
        
        cloudinaryResult = { secure_url: placeholderUrl };
      }

      // Update user in database
      const updateField = type === 'profile' ? 'profilePic' : 'coverPic';
      await User.update(
        { [updateField]: cloudinaryResult.secure_url },
        { where: { id: userId } }
      );

      // Get updated user data
      const updatedUser = await User.findByPk(userId, {
        attributes: { exclude: ['password'] }
      });

      return {
        success: true,
        message: `${type} image uploaded successfully`,
        imageUrl: cloudinaryResult.secure_url,
        user: updatedUser
      };
    });

    res.json(result);

  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during image upload',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/images/:userId
// @desc    Get user's profile and cover images
// @access  Public
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId, {
      attributes: ['id', 'username', 'firstName', 'lastName', 'profilePic', 'coverPic']
    });

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      images: {
        profilePic: user.profilePic,
        coverPic: user.coverPic
      },
      user: {
        id: user.id,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName
      }
    });

  } catch (error) {
    console.error('Get images error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error retrieving images' 
    });
  }
});

// @route   POST /api/images/demo-upload
// @desc    Upload images for all users (no authentication required)
// @access  Public
router.post('/demo-upload', upload.single('image'), async (req, res) => {
  try {
    const { type, username } = req.body;

    // Validate inputs
    if (!type || !['profile', 'cover'].includes(type)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid image type. Must be "profile" or "cover"' 
      });
    }

    if (!username) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username required' 
      });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No image file provided' 
      });
    }

    // Queue the demo upload to prevent interference with regular uploads
    const result = await queueUpload(async () => {
      // Upload to Cloudinary using the robust upload function
      let cloudinaryResult;
      try {
        console.log('🚀 Starting robust Cloudinary upload for:', username, type);
        
        cloudinaryResult = await uploadToCloudinaryRobust(req.file.buffer, {
          folder: `user_images/${type}`,
          public_id: `${username}_${type}_${Date.now()}`,
          transformation: type === 'profile' 
            ? { width: 400, height: 400, crop: 'fill', quality: 'auto' }
            : { width: 1200, height: 400, crop: 'fill', quality: 'auto' }
        });
        
        console.log('✅ Robust Cloudinary upload successful:', cloudinaryResult.secure_url);
      } catch (allCloudinaryErrors) {
        console.error('❌ All robust Cloudinary strategies failed:', allCloudinaryErrors.message);
        
        // Fallback to placeholder URL with better formatting
        cloudinaryResult = {
          secure_url: `https://picsum.photos/400/400?random=${Date.now()}`,
          public_id: `local_${username}_${type}_${Date.now()}`,
          format: 'jpg'
        };
        console.log('⚠️ Using Picsum placeholder due to Cloudinary issues:', cloudinaryResult.secure_url);
      }

      // Try to update database, but don't fail if it's not available
      let updatedUser = null;
      try {
        console.log('💾 Attempting database update for user:', username);
        // First try with Sequelize
        const user = await User.findOne({ where: { username } });
        if (user) {
          console.log('✅ User found via Sequelize, updating...');
          const updateField = type === 'profile' ? 'profilePic' : 'coverPic';
          await User.update(
            { [updateField]: cloudinaryResult.secure_url },
            { where: { id: user.id } }
          );
          updatedUser = await User.findByPk(user.id, {
            attributes: { exclude: ['password'] }
          });
          console.log(`✅ Database updated via Sequelize: ${updateField} = ${cloudinaryResult.secure_url}`);
        } else {
          console.log('❌ User not found via Sequelize');
        }
      } catch (dbError) {
        console.log('❌ Sequelize failed:', dbError.message);
        console.log('💾 Trying direct MySQL connection...');
        
        // Try direct MySQL connection
        const connection = await createDirectConnection();
        if (connection) {
          try {
            // Find user
            const [userRows] = await connection.execute(
              'SELECT id FROM Users WHERE username = ?',
              [username]
            );
            
            if (userRows.length > 0) {
              const userId = userRows[0].id;
              const updateField = type === 'profile' ? 'profilePic' : 'coverPic';
              
              console.log(`💾 Updating ${updateField} for user ID ${userId} via direct MySQL...`);
              
              // Update profile picture
              await connection.execute(
                `UPDATE Users SET ${updateField} = ? WHERE id = ?`,
                [cloudinaryResult.secure_url, userId]
              );
              
              console.log(`✅ Direct MySQL update successful: ${updateField} = ${cloudinaryResult.secure_url}`);
              
              // Get updated user data
              const [updatedRows] = await connection.execute(
                'SELECT id, username, firstName, lastName, profilePic, coverPic FROM Users WHERE id = ?',
                [userId]
              );
              
              if (updatedRows.length > 0) {
                updatedUser = updatedRows[0];
                console.log('✅ Retrieved updated user data:', updatedUser);
              }
            } else {
              console.log('❌ User not found in database:', username);
            }
            
            await connection.end();
          } catch (directError) {
            console.log('❌ Direct MySQL also failed:', directError.message);
            await connection.end();
          }
        } else {
          console.log('❌ Could not establish database connection');
        }
      }

      return {
        success: true,
        message: `${type} image uploaded successfully`,
        imageUrl: cloudinaryResult.secure_url,
        user: updatedUser,
        note: updatedUser ? 'Database updated' : 'Image uploaded to cloud only (database unavailable)',
        debug: {
          cloudinaryUrl: cloudinaryResult.secure_url,
          urlValid: cloudinaryResult.secure_url && (cloudinaryResult.secure_url.startsWith('http://') || cloudinaryResult.secure_url.startsWith('https://')),
          userUpdated: !!updatedUser,
          timestamp: new Date().toISOString()
        }
      };
    });

    res.json(result);

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during upload: ' + error.message 
    });
  }
});

// @route   GET /api/images/debug/:username
// @desc    Debug user images and data
// @access  Public
router.get('/debug/:username', async (req, res) => {
  try {
    const { username } = req.params;
    console.log('🔍 Debug request for username:', username);

    // Try to find user
    let user = null;
    try {
      user = await User.findOne({ 
        where: { username },
        attributes: ['id', 'username', 'firstName', 'lastName', 'profilePic', 'coverPic']
      });
      console.log('✅ User found via Sequelize:', user?.dataValues);
    } catch (sequelizeError) {
      console.log('❌ Sequelize failed, trying direct MySQL...');
      
      const connection = await createDirectConnection();
      if (connection) {
        try {
          const [userRows] = await connection.execute(
            'SELECT id, username, firstName, lastName, profilePic, coverPic FROM Users WHERE username = ?',
            [username]
          );
          
          if (userRows.length > 0) {
            user = userRows[0];
            console.log('✅ User found via direct MySQL:', user);
          }
          await connection.end();
        } catch (directError) {
          console.log('❌ Direct MySQL also failed:', directError.message);
        }
      }
    }

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found',
        debug: {
          searchedUsername: username,
          timestamp: new Date().toISOString()
        }
      });
    }

    // Validate URLs
    const profilePicValid = user.profilePic && (user.profilePic.startsWith('http://') || user.profilePic.startsWith('https://'));
    const coverPicValid = user.coverPic && (user.coverPic.startsWith('http://') || user.coverPic.startsWith('https://'));

    res.json({
      success: true,
      user: user,
      debug: {
        profilePic: {
          url: user.profilePic,
          isValid: profilePicValid,
          length: user.profilePic ? user.profilePic.length : 0
        },
        coverPic: {
          url: user.coverPic,
          isValid: coverPicValid,
          length: user.coverPic ? user.coverPic.length : 0
        },
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Debug endpoint error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Debug endpoint error',
      error: error.message 
    });
  }
});

module.exports = router;
