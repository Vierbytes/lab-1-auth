// User Routes - handles registration and login
// I'm setting up the API endpoints for user authentication here

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ===========================================
// POST /api/users/register - Create new user
// ===========================================
router.post('/register', async (req, res) => {
    try {
        // Pulling out the data from the request body
        // This is what the client sends us when they submit the registration form
        const { username, email, password } = req.body;

        // First, check if a user with this email already exists
        // We don't want duplicate accounts!
        const existingUser = await User.findOne({ email: email });

        if (existingUser) {
            // 400 = Bad Request - the client sent invalid data
            return res.status(400).json({
                message: 'A user with this email already exists.'
            });
        }

        // Create a new user document
        // The password will be automatically hashed by our pre-save hook!
        const newUser = new User({
            username,
            email,
            password
        });

        // Save to the database
        await newUser.save();

        // 201 = Created - we successfully created a new resource
        // Important: We're not sending back the password field for security
        // I learned this is called "sanitizing" the response
        res.status(201).json({
            message: 'User registered successfully!',
            user: {
                _id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                createdAt: newUser.createdAt
            }
        });

    } catch (error) {
        // Something went wrong on our end
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error during registration.' });
    }
});

// ===========================================
// POST /api/users/login - Authenticate user
// ===========================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Try to find the user by their email
        const user = await User.findOne({ email: email });

        // If no user found, return generic error
        // Important: We use the same error message for both wrong email AND wrong password
        // This prevents attackers from figuring out which emails are registered
        if (!user) {
            return res.status(400).json({
                message: 'Incorrect email or password.'
            });
        }

        // Check if the password matches using our custom method
        const isMatch = await user.isCorrectPassword(password);

        if (!isMatch) {
            // Same generic error message as above for security
            return res.status(400).json({
                message: 'Incorrect email or password.'
            });
        }

        // Password is correct! Now we create a JWT token
        // The payload contains non-sensitive data that we might need later
        const payload = {
            _id: user._id,
            username: user.username
        };

        // Sign the token with our secret key
        // expiresIn: '1h' means the token will be valid for 1 hour
        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: '1h'
        });

        // Send back the token and user info
        res.json({
            message: 'Login successful!',
            token: token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login.' });
    }
});

module.exports = router;
