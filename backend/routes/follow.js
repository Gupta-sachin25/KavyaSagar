const express = require('express');
const jwt = require('jsonwebtoken');
const Follow = require('../models/Follow');
const User = require('../models/User');
const Notification = require('../models/Notification');

const router = express.Router();

const verifyToken = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ message: 'Access Denied' });
  try {
    req.user = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET || 'secretkey');
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid Token' });
  }
};

// Follow a user
router.post('/:userId', verifyToken, async (req, res) => {
  try {
    if (req.params.userId === req.user.id) {
      return res.status(400).json({ message: "You can't follow yourself" });
    }
    const target = await User.findById(req.params.userId);
    if (!target) return res.status(404).json({ message: 'User not found' });

    const existing = await Follow.findOne({ follower: req.user.id, following: req.params.userId });
    if (existing) {
      await existing.deleteOne();
      return res.json({ followed: false, message: 'Unfollowed' });
    }

    await Follow.create({ follower: req.user.id, following: req.params.userId });

    // Create notification
    await Notification.create({
      recipient: req.params.userId,
      sender: req.user.id,
      type: 'follow'
    });

    res.json({ followed: true, message: 'Followed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Check if current user follows a target
router.get('/status/:userId', verifyToken, async (req, res) => {
  try {
    const exists = await Follow.findOne({ follower: req.user.id, following: req.params.userId });
    res.json({ followed: !!exists });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get followers of a user
router.get('/followers/:userId', async (req, res) => {
  try {
    const followers = await Follow.find({ following: req.params.userId })
      .populate('follower', 'username profilePic');
    res.json(followers.map(f => f.follower).filter(Boolean));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get users a user is following
router.get('/following/:userId', async (req, res) => {
  try {
    const following = await Follow.find({ follower: req.params.userId })
      .populate('following', 'username profilePic');
    res.json(following.map(f => f.following).filter(Boolean));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
