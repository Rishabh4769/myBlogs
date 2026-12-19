const Blog = require('../models/blogs');
const { isConnected } = require('../config/database');

const ensureDb = (res) => {
    if (isConnected()) return true;
    res.status(503).json({ message: 'Database not connected.' });
    return false;
};

// ── GET /api/blogs ────────────────────────────────────────────────────────────
const getBlogs = async (req, res) => {
    try {
        if (!ensureDb(res)) return;
        const { category, tag, author } = req.query;
        const filter = {};
        if (category && category !== 'All') filter.category = category;
        if (tag) filter.tags = tag;
        if (author) filter.authorId = author;

        const blogs = await Blog.find(filter).sort({ createdAt: -1 });
        res.status(200).json(blogs);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching blogs.', error: err.message });
    }
};

// ── GET /api/blogs/:id ────────────────────────────────────────────────────────
const getBlogById = async (req, res) => {
    try {
        if (!ensureDb(res)) return;
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Blog not found.' });
        res.status(200).json(blog);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching blog.', error: err.message });
    }
};

// ── POST /api/blogs/:id/view ──────────────────────────────────────────────────
const incrementBlogViews = async (req, res) => {
    try {
        if (!ensureDb(res)) return;
        const blog = await Blog.findByIdAndUpdate(
            req.params.id,
            { $inc: { views: 1 } },
            { returnDocument: 'after' }
        );
        if (!blog) return res.status(404).json({ message: 'Blog not found.' });
        res.status(200).json({ views: blog.views });
    } catch (err) {
        res.status(500).json({ message: 'Error updating views.', error: err.message });
    }
};

// ── POST /api/blogs ───────────────────────────────────────────────────────────
// Requires verifyToken — any logged-in user (or admin) can create
const createBlog = async (req, res) => {
    try {
        if (!ensureDb(res)) return;
        const { title, content, category, tags } = req.body;

        if (!title?.trim() || !content?.trim()) {
            return res.status(400).json({ message: 'Title and content are required.' });
        }

        const blog = await Blog.create({
            title: title.trim(),
            content: content.trim(),
            authorName: req.user.username || 'Anonymous',
            authorId: req.user.id || null,
            category: category || 'General',
            tags: Array.isArray(tags) ? tags : [],
        });

        res.status(201).json(blog);
    } catch (err) {
        res.status(500).json({ message: 'Error creating blog.', error: err.message });
    }
};

// ── PUT /api/blogs/:id ────────────────────────────────────────────────────────
// Owner or admin can update
const updateBlog = async (req, res) => {
    try {
        if (!ensureDb(res)) return;
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Blog not found.' });

        const isOwner = blog.authorId && blog.authorId.toString() === req.user.id;
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'Forbidden: you can only edit your own posts.' });
        }

        const { title, content, category, tags } = req.body;
        const updated = await Blog.findByIdAndUpdate(
            req.params.id,
            { title, content, category, tags },
            { returnDocument: 'after', runValidators: true }
        );

        res.status(200).json(updated);
    } catch (err) {
        res.status(500).json({ message: 'Error updating blog.', error: err.message });
    }
};

// ── DELETE /api/blogs/:id ─────────────────────────────────────────────────────
// Owner or admin can delete
const deleteBlog = async (req, res) => {
    try {
        if (!ensureDb(res)) return;
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Blog not found.' });

        const isOwner = blog.authorId && blog.authorId.toString() === req.user.id;
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'Forbidden: you can only delete your own posts.' });
        }

        await blog.deleteOne();
        res.status(200).json({ message: 'Blog deleted successfully.' });
    } catch (err) {
        res.status(500).json({ message: 'Error deleting blog.', error: err.message });
    }
};

module.exports = { getBlogs, getBlogById, incrementBlogViews, createBlog, updateBlog, deleteBlog };
