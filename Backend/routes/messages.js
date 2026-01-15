const express = require('express');
const Message = require('../models/Message');
const upload = require('../middleware/upload');
const { FileUploadService } = require('../services/fileUpload');
const router = express.Router();

// Get messages between two users
router.get('/:user1/:user2', async (req, res) => {
  try {
    const { user1, user2 } = req.params;
    const { Op } = require('sequelize');
    const messages = await Message.findAll({
      where: {
        [Op.or]: [
          { [Op.and]: [{ fromUser: user1 }, { toUser: user2 }] },
          { [Op.and]: [{ fromUser: user2 }, { toUser: user1 }] }
        ]
      },
      order: [['timestamp', 'ASC']]
    });
    res.json(messages);
  } catch (e) {
    console.error('Message query error:', e);
    res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

// Send a text message (existing functionality)
router.post('/', async (req, res) => {
  try {
    const { fromUser, toUser, content, image } = req.body;
    
    // Get user IDs for foreign key relationships (optional for backward compatibility)
    const User = require('../models/User');
    let fromUserId = null;
    let toUserId = null;
    
    try {
      const fromUserRecord = await User.findOne({ where: { username: fromUser } });
      const toUserRecord = await User.findOne({ where: { username: toUser } });
      fromUserId = fromUserRecord ? fromUserRecord.id : null;
      toUserId = toUserRecord ? toUserRecord.id : null;
    } catch (err) {
      console.log('User lookup failed, continuing with username only');
    }
    
    const message = await Message.create({ 
      fromUser, 
      toUser, 
      fromUserId,
      toUserId,
      content, 
      image,
      fileType: 'text'
    });
    res.status(201).json({ msg: 'Message sent', message });
  } catch (e) {
    res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

// Send a message with file (image or video)
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { fromUser, toUser, content } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ msg: 'No file uploaded' });
    }

    const fileType = FileUploadService.getFileType(req.file.mimetype);
    let fileUrl = '';
    
    if (fileType === 'image') {
      const result = await FileUploadService.uploadImage(req.file);
      fileUrl = result.secure_url;
    } else if (fileType === 'video') {
      const result = await FileUploadService.uploadVideo(req.file);
      fileUrl = result.secure_url;
    } else {
      return res.status(400).json({ msg: 'Invalid file type' });
    }

    const messageData = {
      fromUser,
      toUser,
      content: content || '',
      fileType,
      fileName: req.file.originalname,
      fileSize: req.file.size
    };

    if (fileType === 'image') {
      messageData.image = fileUrl;
    } else if (fileType === 'video') {
      messageData.video = fileUrl;
    }

    const message = await Message.create(messageData);
    res.status(201).json({ msg: 'Message with file sent successfully', message });
  } catch (e) {
    console.error('Upload error:', e);
    res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

module.exports = router;
