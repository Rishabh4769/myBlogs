const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
            maxlength: [200, 'Title cannot exceed 200 characters'],
        },
        content: {
            type: String,
            required: [true, 'Content is required'],
        },
        // authorName is a display string; authorId links to User
        authorName: {
            type: String,
            default: 'Anonymous',
            trim: true,
        },
        authorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        category: {
            type: String,
            enum: ['Cyber Security', 'Cyber Crime', 'Coding', 'General'],
            default: 'General',
            trim: true,
        },
        tags: {
            type: [String],
            default: [],
        },
        views: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    { timestamps: true }
);

// Text index for future search
blogSchema.index({ title: 'text', content: 'text' });

module.exports = mongoose.model('Blog', blogSchema);
