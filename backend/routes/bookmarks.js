const express = require('express');
const jwt = require('jsonwebtoken');
const Bookmark = require('../models/Bookmark');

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

// Toggle bookmark
router.post('/:postId', verifyToken, async (req, res) => {
  try {
    const existing = await Bookmark.findOne({ user: req.user.id, post: req.params.postId });
    if (existing) {
      await existing.deleteOne();
      return res.json({ bookmarked: false });
    }
    await Bookmark.create({ user: req.user.id, post: req.params.postId });
    res.json({ bookmarked: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all bookmarks for current user
router.get('/', verifyToken, async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user.id })
      .populate({ path: 'post', populate: { path: 'author', select: 'username profilePic' } })
      .sort({ createdAt: -1 });
    res.json(bookmarks.filter(b => b.post).map(b => b.post));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Check if post is bookmarked
router.get('/status/:postId', verifyToken, async (req, res) => {
  try {
    const exists = await Bookmark.findOne({ user: req.user.id, post: req.params.postId });
    res.json({ bookmarked: !!exists });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
