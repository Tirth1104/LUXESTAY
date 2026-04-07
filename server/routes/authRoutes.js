const express = require('express');
const router = express.Router();
const JsonDb = require('../utils/jsonDb');
const User = new JsonDb('users');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'luxe_stay_secret_fallback_key', {
        expiresIn: '30d',
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const { encrypt, decrypt } = require('../utils/encryption');
const EncryptedUser = new JsonDb('encrypted_users');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
    const { name, email, password, role } = req.body;
    const emailLower = email.toLowerCase();

    try {
        // Check both databases just in case, but prioritize the new one
        const userExists = await EncryptedUser.findOne({ email: emailLower }) || await User.findOne({ email: emailLower });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Encrypt password (reversible)
        const encryptedPassword = encrypt(password);

        const user = await EncryptedUser.create({
            name,
            email: emailLower,
            password: encryptedPassword, // Storing encrypted-only
            role: role || 'guest',
            walletBalance: 10000,
            wishlist: [],
            loyaltyPoints: 0
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                walletBalance: user.walletBalance,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const emailLower = email.toLowerCase();

    try {
        // First check Encrypted DB (New Users)
        let user = await EncryptedUser.findOne({ email: emailLower });
        let isMatch = false;

        if (user) {
            // DECRYPT and MATCH
            const originalPassword = decrypt(user.password);
            if (originalPassword === password) {
                isMatch = true;
            }
        } else {
            // Fallback to Old DB (Old Users) - bcrypt
            user = await User.findOne({ email: emailLower });
            if (user && (await bcrypt.compare(password, user.password))) {
                isMatch = true;
            }
        }

        if (user && isMatch) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                walletBalance: user.walletBalance !== undefined ? user.walletBalance : 10000,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
