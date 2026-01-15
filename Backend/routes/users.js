const express = require('express');
const User = require('../models/User');
const upload = require('../middleware/upload');
const { FileUploadService } = require('../services/fileUpload');
const router = express.Router();

// Search users endpoint - READ ONLY, no data modification
router.get('/search/all', async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['username', 'firstName', 'lastName', 'email', 'phone'], // Only safe public fields
      order: [['firstName', 'ASC']] // Simple alphabetical order
    });
    res.json(users);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Get user profile by username
router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ where: { username: req.params.username } });
    if (!user) return res.status(404).json({ msg: 'User not found' });
    const { password, ...userData } = user.toJSON();
    res.json(userData);
  } catch (e) {
    res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

// Update user profile (basic info, bio, etc.)
router.put('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ where: { username: req.params.username } });
    if (!user) return res.status(404).json({ msg: 'User not found' });
    await user.update(req.body);
    res.json({ msg: 'Profile updated', user });
  } catch (e) {
    res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

// Upload profile picture
router.post('/:username/profile-picture', upload.single('profilePic'), async (req, res) => {
  try {
    const user = await User.findOne({ where: { username: req.params.username } });
    if (!user) return res.status(404).json({ msg: 'User not found' });

    if (!req.file) {
      return res.status(400).json({ msg: 'No file uploaded' });
    }

    const fileType = FileUploadService.getFileType(req.file.mimetype);
    if (fileType !== 'image') {
      return res.status(400).json({ msg: 'Only images are allowed for profile pictures' });
    }

    const result = await FileUploadService.uploadImage(req.file);
    await user.update({ profilePic: result.secure_url });

    res.json({ 
      msg: 'Profile picture updated successfully', 
      profilePic: result.secure_url 
    });
  } catch (e) {
    console.error('Profile picture upload error:', e);
    res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

// Upload cover picture
router.post('/:username/cover-picture', upload.single('coverPic'), async (req, res) => {
  try {
    const user = await User.findOne({ where: { username: req.params.username } });
    if (!user) return res.status(404).json({ msg: 'User not found' });

    if (!req.file) {
      return res.status(400).json({ msg: 'No file uploaded' });
    }

    const fileType = FileUploadService.getFileType(req.file.mimetype);
    if (fileType !== 'image') {
      return res.status(400).json({ msg: 'Only images are allowed for cover pictures' });
    }

    const result = await FileUploadService.uploadImage(req.file);
    await user.update({ coverPic: result.secure_url });

    res.json({ 
      msg: 'Cover picture updated successfully', 
      coverPic: result.secure_url 
    });
  } catch (e) {
    console.error('Cover picture upload error:', e);
    res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

module.exports = router;
