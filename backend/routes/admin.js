const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

const router = express.Router();

// Middleware to verify token and admin role
const verifyAdmin = async (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ message: 'Access Denied' });

  try {
    const verified = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET || 'secretkey');
    const user = await User.findById(verified.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid Token' });
  }
};

// DELETE a post globally
router.delete('/posts/:id', verifyAdmin, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    
    await post.deleteOne();
    // Also delete associated comments
    await Comment.deleteMany({ post: req.params.id });
    
    res.json({ message: 'Post deleted successfully by admin' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// BAN or UNBAN a user (soft ban: maybe we just delete them or add a banned flag, let's just delete them for MVP simplicity, or change role to 'banned')
// We will add a 'status' field to User implicitly if we want, but deleting is easier.
// Let's implement a real Ban by changing their role to 'banned' (need to update User model though).
// For MVP without changing User schema again, we will just delete the user.
router.put('/ban/:id', verifyAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(400).json({ message: 'Cannot ban another admin' });

    // Actually delete the user and all their posts
    await Post.deleteMany({ author: user._id });
    await Comment.deleteMany({ author: user._id });
    await user.deleteOne();

    res.json({ message: 'User and all their content has been permanently banned and removed.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET recent activity for admin panel
router.get('/dashboard', verifyAdmin, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).limit(20).select('-password -resetPasswordToken -resetPasswordExpires');
    const posts = await Post.find().sort({ createdAt: -1 }).limit(20).populate('author', 'username');
    
    res.json({ users, posts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
