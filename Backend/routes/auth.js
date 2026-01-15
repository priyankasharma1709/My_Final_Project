const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, phone } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ msg: 'Missing required fields' });
    }
    const exists = await User.findOne({ where: { username } });
    if (exists) {
      return res.status(400).json({ msg: 'Username already exists' });
    }
    const emailExists = await User.findOne({ where: { email } });
    if (emailExists) {
      return res.status(400).json({ msg: 'Email already exists' });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, password: hash, firstName, lastName, phone });
    return res.status(201).json({ msg: 'User registered', user: { username: user.username, email: user.email } });
  } catch (e) {
    return res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET || 'supersecretkey',
      { expiresIn: '7d' }
    );
    return res.json({
      token,
      user: {
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone
      }
    });
  } catch (e) {
    return res.status(500).json({ msg: 'Server error', error: e.message });
  }
});

module.exports = router;
