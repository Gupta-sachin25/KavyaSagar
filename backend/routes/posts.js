const express = require('express');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');
const Post = require('../models/Post');
const User = require('../models/User');
const fs = require('fs');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Setup Multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ message: 'Access Denied' });

  try {
    const verified = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET || 'secretkey');
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid Token' });
  }
};

// GET all posts with pagination and optional category filter
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const skip = (page - 1) * limit;
    const category = req.query.category;

    const query = { status: { $ne: 'draft' } };
    if (category) {
      query.category = category;
    }

    const totalPosts = await Post.countDocuments(query);
    const posts = await Post.find(query)
      .populate('author', 'username profilePic')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      hasMore: page < Math.ceil(totalPosts / limit)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET trending posts using engagement score algorithm
router.get('/trending', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const skip = (page - 1) * limit;

    const pipeline = [
      { $match: { status: 'published' } },
      {
        $addFields: {
          likesCount: { $size: { $ifNull: ["$likes", []] } },
          hoursSincePosted: { $divide: [ { $subtract: [new Date(), "$createdAt"] }, 3600000 ] }
        }
      },
      {
        $addFields: {
          // Score = (likes * 1.5 + views) / (hours + 2)^1.8
          score: {
            $divide: [
              { $add: [ { $multiply: ["$likesCount", 1.5] }, { $ifNull: ["$views", 0] } ] },
              { $pow: [ { $add: ["$hoursSincePosted", 2] }, 1.8 ] }
            ]
          }
        }
      },
      { $sort: { score: -1 } },
      { $skip: skip },
      { $limit: limit }
    ];

    const trendingPosts = await Post.aggregate(pipeline);
    const populated = await Post.populate(trendingPosts, { path: 'author', select: 'username profilePic' });

    // For simplicity, just assuming true if we got full limit
    res.json({
      posts: populated,
      currentPage: page,
      hasMore: populated.length === limit
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET search posts
router.get('/search', async (req, res) => {
  try {
    const q = req.query.q;
    if (!q) return res.json([]);
    const posts = await Post.find(
      { $text: { $search: q }, status: { $ne: 'draft' } },
      { score: { $meta: "textScore" } }
    )
    .sort({ score: { $meta: "textScore" } })
    .populate('author', 'username profilePic')
    .limit(20);
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single post by ID
router.get('/:id', async (req, res) => {
  try {
    if (req.params.id === 'search' || req.params.id === 'drafts') return res.status(404).json(); // safety net
    const post = await Post.findById(req.params.id).populate('author', 'username profilePic');
    if (!post) return res.status(404).json({ message: 'Not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET drafts for current user
router.get('/drafts', verifyToken, async (req, res) => {
  try {
    const drafts = await Post.find({ author: req.user.id, status: 'draft' })
      .sort({ createdAt: -1 });
    res.json(drafts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a new post
router.post('/', verifyToken, upload.single('image'), async (req, res) => {
  try {
    const { title, content, category, status } = req.body;

    if (status !== 'draft' && (!title || !content)) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const newPost = new Post({
      title,
      content,
      category: category || 'Poetry',
      author: req.user.id,
      image: req.file ? `/uploads/${req.file.filename}` : '',
      status: status || 'published'
    });

    const savedPost = await newPost.save();
    const populated = await savedPost.populate('author', 'username profilePic');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update a post (Auto-save / Edit)
router.put('/:id', verifyToken, upload.single('image'), async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.author.toString() !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

    const { title, content, category, status } = req.body;
    if (title) post.title = title;
    if (content) post.content = content;
    if (category) post.category = category;
    if (status) post.status = status;
    if (req.file) post.image = `/uploads/${req.file.filename}`;

    const updated = await post.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Like / Unlike a post
router.post('/:id/like', verifyToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const userId = req.user.id;
    const alreadyLiked = post.likes.includes(userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter(id => id.toString() !== userId);
    } else {
      post.likes.push(userId);
    }

    await post.save();
    res.json({ likes: post.likes.length, liked: !alreadyLiked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
