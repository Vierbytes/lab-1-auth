// Server.js - Main entry point for Innovate Inc. User Portal API
// This file sets up the Express server and connects to MongoDB

// Load environment variables FIRST before anything else
// This makes the variables in .env available via process.env
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');

// Import our routes
const userRoutes = require('./routes/userRoutes');

// Create the Express app
const app = express();

// ===========================================
// Middleware
// ===========================================
// This middleware parses incoming JSON data in request bodies
// Without this, req.body would be undefined!
app.use(express.json());

// ===========================================
// Routes
// ===========================================
// Mount the user routes at /api/users
// So POST /api/users/register will hit our register endpoint
app.use('/api/users', userRoutes);

// Simple home route to check if server is running
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Innovate Inc. User Portal API!' });
});

// ===========================================
// Database Connection & Server Start
// ===========================================
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
// I learned that mongoose.connect returns a promise, so we can use .then()
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB successfully!');

        // Only start the server after we're connected to the database
        // This prevents errors if someone tries to register before DB is ready
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
            console.log(`Try visiting: http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        // If we can't connect to the database, log the error
        console.error('Failed to connect to MongoDB:', error.message);
        process.exit(1);  // Exit with error code
    });
