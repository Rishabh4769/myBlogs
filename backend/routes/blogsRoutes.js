const express = require('express');
const router = express.Router();
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');
const {
    getBlogs,
    getBlogById,
    incrementBlogViews,
    createBlog,
    updateBlog,
    deleteBlog,
} = require('../controllers/blogController');

// Public
router.get('/', getBlogs);
router.get('/:id', getBlogById);
router.post('/:id/view', incrementBlogViews);

// Any logged-in user can create
router.post('/', verifyToken, createBlog);

// Owner or admin can update/delete (ownership checked inside controller)
router.put('/:id', verifyToken, updateBlog);
router.delete('/:id', verifyToken, deleteBlog);

module.exports = router;
