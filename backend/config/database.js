//! database connection
const mongoose = require('mongoose');
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    throw new Error('MONGO_URI is required');
}

mongoose.set('bufferCommands', false);

const connectionPromise = mongoose.connect(MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
})
    .then(async () => {
        console.log('Connected to MongoDB');

        try {
            await mongoose.connection.collection('blogs').dropIndex('id_1');
            console.log('Removed old blogs.id index');
        } catch (error) {
            if (error.codeName !== 'IndexNotFound') {
                console.error('Error removing old blogs.id index:', error.message);
            }
        }
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err.message);
    });

const isConnected = () => mongoose.connection.readyState === 1;

module.exports = { mongoose, connectionPromise, isConnected };
