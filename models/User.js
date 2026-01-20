// User Model for Innovate Inc.
// I learned that mongoose helps us define the structure of our MongoDB documents
// and gives us methods to interact with the database easily

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Defining the schema - this is like a blueprint for what a user looks like
// I found out that schemas let us enforce structure on our data
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true  // automatically removes whitespace from the beginning and end
    },
    email: {
        type: String,
        required: true,
        unique: true,  // this makes sure no two users can have the same email
        lowercase: true,  // converts email to lowercase before saving
        trim: true
    },
    password: {
        type: String,
        required: true
    }
}, {
    // timestamps automatically adds createdAt and updatedAt fields
    timestamps: true
});

// Pre-save hook - this runs BEFORE the document is saved to the database
// I was confused about this at first but basically it intercepts the save operation
// This is where we hash the password so we never store plain text passwords
// Note: In Mongoose 9+, async hooks don't need the 'next' callback anymore!
userSchema.pre('save', async function() {
    // 'this' refers to the document being saved
    // We only want to hash the password if it's been modified (or is new)
    // Otherwise we'd re-hash an already hashed password on every save!
    if (!this.isModified('password')) {
        return;
    }

    // The salt rounds (10) determines how much processing time is needed
    // Higher number = more secure but slower. 10 is a good default
    const saltRounds = 10;
    this.password = await bcrypt.hash(this.password, saltRounds);
});

// Instance method to check if a password is correct
// This gets called on a user document like: user.isCorrectPassword('password123')
userSchema.methods.isCorrectPassword = async function(candidatePassword) {
    // bcrypt.compare handles the hashing and comparison for us
    // It returns true if the passwords match, false otherwise
    return await bcrypt.compare(candidatePassword, this.password);
};

// Creating the model from our schema
// The first argument 'User' is what mongoose will use to name the collection (users)
const User = mongoose.model('User', userSchema);

module.exports = User;
