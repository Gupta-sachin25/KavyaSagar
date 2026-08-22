const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Post = require('../models/Post');
const Follow = require('../models/Follow');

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

// GET public profile by username
router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const posts = await Post.find({ author: user._id, status: { $ne: 'draft' } })
      .sort({ createdAt: -1 });

    const followerCount = await Follow.countDocuments({ following: user._id });
    const followingCount = await Follow.countDocuments({ follower: user._id });

    res.json({ user, posts, followerCount, followingCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE current user's profile (bio, profilePic)
router.put('/me/update', verifyToken, async (req, res) => {
  try {
    const { bio, profilePic } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { bio, profilePic } },
      { new: true }
    ).select('-password');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET user analytics
router.get('/me/analytics', verifyToken, async (req, res) => {
  try {
    const posts = await Post.find({ author: req.user.id, status: 'published' });
    const totalViews = posts.reduce((sum, post) => sum + (post.views || 0), 0);
    const totalLikes = posts.reduce((sum, post) => sum + (post.likes ? post.likes.length : 0), 0);
    const followers = await Follow.countDocuments({ following: req.user.id });

    // In a real app we might track 30-day deltas, but for now just lifetime totals
    res.json({
      totalViews,
      totalLikes,
      followers,
      totalPosts: posts.length
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Search users
router.get('/search/users', async (req, res) => {
  try {
    const q = req.query.q;
    if (!q) return res.json([]);
    const users = await User.find({
      username: { $regex: q, $options: 'i' }
    }).select('username profilePic').limit(10);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
