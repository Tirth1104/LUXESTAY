const express = require('express');
const router = express.Router();
const JsonDb = require('../utils/jsonDb');
const User = new JsonDb('users');
const { protect, admin } = require('../middleware/authMiddleware');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const EncryptedUser = new JsonDb('encrypted_users');

router.get('/', protect, admin, async (req, res) => {
    try {
        const users = await User.find({});
        const encryptedUsers = await EncryptedUser.find({});

        const allUsers = [...users, ...encryptedUsers];

        // Remove passwords from response
        const sanitizedUsers = allUsers.map(user => {
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        });
        res.json(sanitizedUsers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
router.get('/:id', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            const { password, ...userWithoutPassword } = user;
            res.json(userWithoutPassword);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            await User.delete(req.params.id);
            res.json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get user wishlist (populated)
// @route   GET /api/users/wishlist
// @access  Private
router.get('/wishlist', protect, async (req, res) => {
    try {
        const EncryptedUser = new JsonDb('encrypted_users');
        const User = new JsonDb('users');
        const Room = new JsonDb('rooms');

        // Find user
        let user = await EncryptedUser.findById(req.user._id);
        if (!user) user = await User.findById(req.user._id);

        if (user) {
            const wishlistIds = user.wishlist || [];
            // Fetch all rooms and filter (efficient enough for file DB)
            const allRooms = await Room.find({});
            const wishlistRooms = allRooms.filter(room => wishlistIds.includes(room._id) || wishlistIds.includes(String(room.id)));
            res.json(wishlistRooms);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Toggle Wishlist item
// @route   PUT /api/users/wishlist
// @access  Private
router.put('/wishlist', protect, async (req, res) => {
    const { roomId } = req.body;
    try {
        const EncryptedUser = new JsonDb('encrypted_users');
        const User = new JsonDb('users');

        let user = await EncryptedUser.findById(req.user._id);
        let db = EncryptedUser;

        if (!user) {
            user = await User.findById(req.user._id);
            db = User;
        }

        if (user) {
            if (!user.wishlist) user.wishlist = [];

            // Check if exists
            const startLen = user.wishlist.length;
            user.wishlist = user.wishlist.filter(id => id !== roomId);

            // If length didn't change, it wasn't there, so add it
            if (user.wishlist.length === startLen) {
                user.wishlist.push(roomId);
            }

            await db.update(req.user._id, user);
            res.json(user.wishlist);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update user wallet (Admin add/deduct funds)
// @route   PUT /api/users/:id/wallet
// @access  Private/Admin
router.put('/:id/wallet', protect, admin, async (req, res) => {
    try {
        const { amount, type } = req.body; // type: 'credit' (add) or 'debit' (deduct)
        
        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Please provide a valid positive amount' });
        }

        const EncryptedUser = new JsonDb('encrypted_users');
        const User = new JsonDb('users');
        
        let user = await EncryptedUser.findById(req.params.id);
        let db = EncryptedUser;

        if (!user) {
            user = await User.findById(req.params.id);
            db = User;
        }

        if (user) {
            const currentBalance = user.walletBalance || 0;
            let newBalance = currentBalance;

            if (type === 'credit') {
                newBalance += Number(amount);
            } else if (type === 'debit') {
                newBalance -= Number(amount);
            } else {
                return res.status(400).json({ message: 'Invalid transaction type' });
            }

            user.walletBalance = newBalance;
            await db.update(req.params.id, user);

            res.json({ 
                _id: user._id, 
                name: user.name, 
                email: user.email, 
                walletBalance: user.walletBalance 
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
