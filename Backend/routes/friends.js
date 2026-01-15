const express = require('express');
const User = require('../models/User');
const Friend = require('../models/Friend');
const router = express.Router();

// Get all friends for a user (accepted only)
router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ where: { username: req.params.username } });
    if (!user) return res.status(404).json({ msg: 'User not found' });
    
    const { Op } = require('sequelize');
    // Get friends where user is either the requester or the receiver
    const friends = await Friend.findAll({ 
      where: { 
        [Op.and]: [
          {
            [Op.or]: [
              { userId: user.id },
              { friendId: user.id }
            ]
          },
          { status: 'accepted' }
        ]
      } 
    });
    
    // Extract friend IDs (excluding the current user)
    const friendIds = friends.map(f => f.userId === user.id ? f.friendId : f.userId);
    const friendUsers = await User.findAll({ 
      where: { id: friendIds },
      attributes: ['username', 'firstName', 'lastName', 'profilePic', 'bio'] // Include bio for profile display
    });
    
    res.json(friendUsers.map(u => ({ 
      username: u.username, 
      firstName: u.firstName, 
      lastName: u.lastName, 
      profilePic: u.profilePic,
      bio: u.bio
    })));
  } catch (e) {
    console.error('Friends query error:', e);
    res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

// Send friend request
router.post('/request', async (req, res) => {
  try {
    const { from, to } = req.body;
    const fromUser = await User.findOne({ where: { username: from } });
    const toUser = await User.findOne({ where: { username: to } });
    if (!fromUser || !toUser) return res.status(404).json({ msg: 'User not found' });
    
    const { Op } = require('sequelize');
    // Check if friendship already exists in either direction
    const exists = await Friend.findOne({ 
      where: { 
        [Op.or]: [
          { [Op.and]: [{ userId: fromUser.id }, { friendId: toUser.id }] },
          { [Op.and]: [{ userId: toUser.id }, { friendId: fromUser.id }] }
        ]
      } 
    });
    
    if (exists) return res.status(400).json({ msg: 'Request already sent or already friends' });
    await Friend.create({ userId: fromUser.id, friendId: toUser.id, status: 'pending' });
    res.json({ msg: 'Friend request sent' });
  } catch (e) {
    console.error('Friend request error:', e);
    res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

// Accept friend request
router.post('/accept', async (req, res) => {
  try {
    const { from, to } = req.body;
    const fromUser = await User.findOne({ where: { username: from } });
    const toUser = await User.findOne({ where: { username: to } });
    if (!fromUser || !toUser) return res.status(404).json({ msg: 'User not found' });
    const request = await Friend.findOne({ where: { userId: fromUser.id, friendId: toUser.id, status: 'pending' } });
    if (!request) return res.status(404).json({ msg: 'Request not found' });
    await request.update({ status: 'accepted' });
    // Also create reverse friendship
    await Friend.create({ userId: toUser.id, friendId: fromUser.id, status: 'accepted' });
    res.json({ msg: 'Friend request accepted' });
  } catch (e) {
    res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

module.exports = router;
