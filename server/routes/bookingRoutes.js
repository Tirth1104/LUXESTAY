const express = require('express');
const router = express.Router();
const JsonDb = require('../utils/jsonDb');
const Booking = new JsonDb('bookings');
const Room = new JsonDb('rooms');
const { protect, admin, staff } = require('../middleware/authMiddleware');

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
router.post('/', protect, async (req, res) => {
    const { room, checkInDate, checkOutDate, totalPrice } = req.body;
    console.log('--- DEBUG: POST /api/bookings ---');
    console.log('User:', req.user._id);

    try {
        if (!room || !checkInDate || !checkOutDate || !totalPrice) {
            return res.status(400).json({ message: 'Please add all fields' });
        }

        // Fetch user to check balance - Check Encrypted DB first, then Old DB
        let userDb = new JsonDb('encrypted_users');
        let user = await userDb.findById(req.user._id);

        // If not checking Encrypted DB or not found, try Old DB
        if (!user) {
            userDb = new JsonDb('users');
            user = await userDb.findById(req.user._id);
        }

        if (!user) {
            return res.status(404).json({ message: 'User not found in database' });
        }

        if (user.walletBalance === undefined || user.walletBalance < totalPrice) {
            return res.status(400).json({ message: 'Insufficient wallet balance' });
        }

        // Deduct balance
        user.walletBalance -= totalPrice;
        await userDb.update(user._id, user);

        // Add to Admin (Revenue)
        const allUsers = await new JsonDb('users').find({});
        const adminUser = allUsers.find(u => u.role === 'admin');
        if (adminUser) {
            adminUser.walletBalance = (adminUser.walletBalance || 0) + totalPrice;
            await new JsonDb('users').update(adminUser._id, adminUser);
        }

        const createdBooking = await Booking.create({
            user: req.user._id,
            room,
            checkInDate,
            checkOutDate,
            totalPrice,
            status: 'Confirmed', // Auto-confirm since paid
            paymentStatus: 'Paid',
        });

        // Notification: Notify User of success
        try {
            const Notifications = new JsonDb('notifications');
            const roomData = await Room.findById(room);
            await Notifications.create({
                user: req.user._id,
                message: `Booking confirmed! You have successfully booked ${roomData?.name || 'Room'} for $${totalPrice}.`,
                type: 'success',
                read: false,
                date: new Date()
            });

            // Notification: Notify Admin of new booking
            const allUsers = await new JsonDb('users').find({});
            const adminUser = allUsers.find(u => u.role === 'admin');
            if (adminUser) {
                await Notifications.create({
                    user: adminUser._id,
                    message: `New Booking Alert: ${roomData?.name || 'Room'} booked by ${req.user.name || 'User'} for $${totalPrice}.`,
                    type: 'info',
                    read: false,
                    date: new Date()
                });
            }
        } catch (notifyError) {
            console.error("Failed to create notification:", notifyError);
        }

        // Add Loyalty Points (1 point per $10)
        try {
            const pointsEarned = Math.floor(totalPrice / 10);
            const EncryptedUser = new JsonDb('encrypted_users');
            const User = new JsonDb('users');

            // Try updating in Encrypted DB (New)
            let userFn = await EncryptedUser.findById(req.user._id);
            let dbToUpdate = EncryptedUser;

            if (!userFn) {
                // Fallback to Old DB
                userFn = await User.findById(req.user._id);
                dbToUpdate = User;
            }

            if (userFn) {
                userFn.loyaltyPoints = (userFn.loyaltyPoints || 0) + pointsEarned;
                await dbToUpdate.update(req.user._id, userFn);
            }
        } catch (error) {
            console.error('Error adding loyalty points:', error);
            // Don't fail the booking if points fail
        }

        res.status(201).json(createdBooking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get unavailable dates for a room
// @route   GET /api/bookings/room/:roomId/unavailable
// @access  Public
router.get('/room/:roomId/unavailable', async (req, res) => {
    try {
        const bookings = await Booking.find({
            room: req.params.roomId,
            status: { $in: ['Confirmed', 'Pending'] } // Exclude cancelled
        });

        const unavailableDates = [];

        bookings.forEach(booking => {
            let start = new Date(booking.checkInDate);
            const end = new Date(booking.checkOutDate);

            while (start <= end) {
                unavailableDates.push(new Date(start).toISOString().split('T')[0]);
                start.setDate(start.getDate() + 1);
            }
        });

        res.json(unavailableDates);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update booking status (Cancel & Refund)
// @route   PUT /api/bookings/:id/status
// @access  Private/Admin
// @desc    Update booking status (Cancel & Refund)
// @route   PUT /api/bookings/:id/status
// @access  Private (Admin or User for Cancellation)
router.put('/:id/status', protect, async (req, res) => {
    try {
        const { status } = req.body;
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Permission Check
        const isAdmin = req.user.role === 'admin';
        const isOwner = booking.user === req.user._id || booking.user === String(req.user._id);

        if (!isAdmin) {
            // Non-admins can ONLY cancel their own bookings
            if (!isOwner) {
                return res.status(401).json({ message: 'Not authorized' });
            }
            if (status !== 'Cancelled') {
                return res.status(401).json({ message: 'Users can only cancel bookings' });
            }
        }

        // Refund logic if cancelling
        if (status === 'Cancelled' && booking.status !== 'Cancelled') {
            const refundAmount = booking.totalPrice || 0;

            // Only refund if the booking was paid/confirmed/pending (assuming paid on creation)
            // If checking 'paymentStatus', could be more robust. Assuming 'Paid' for now.
            if (refundAmount > 0) {
                let userDb = new JsonDb('encrypted_users');
                let user = await userDb.findById(booking.user);
                let db = userDb;

                if (!user) {
                    userDb = new JsonDb('users');
                    user = await userDb.findById(booking.user);
                    db = userDb;
                }

                if (user) {
                    user.walletBalance = (user.walletBalance || 0) + refundAmount;
                    await db.update(user._id, user);

                    // Deduct from Admin (Revenue)
                    const allUsers = await new JsonDb('users').find({});
                    const adminUser = allUsers.find(u => u.role === 'admin');
                    if (adminUser) {
                        adminUser.walletBalance = (adminUser.walletBalance || 0) - refundAmount;
                        await new JsonDb('users').update(adminUser._id, adminUser);
                    }
                    console.log(`Refunded ${refundAmount} to user ${user.email}`);
                }
            }
        }

        // Logic (Optional): If status confirmed, ensure payment?
        // Current system deducts on POST /, so we assume it's paid.

        const updatedBooking = await Booking.update(req.params.id, { status });

        // Notification: If Admin updated it, notify User
        if (isAdmin && !isOwner) { // If Admin updated someone else's booking
            try {
                const Notifications = new JsonDb('notifications');
                await Notifications.create({
                    user: booking.user,
                    message: `Your booking for ${booking.room?.name || 'Room'} has been updated to: ${status}`,
                    type: 'info',
                    read: false,
                    date: new Date()
                });
            } catch (notifyError) {
                console.error("Failed to create notification:", notifyError);
            }
        }

        // Notification: If User cancelled, notify Admin
        if (isOwner && status === 'Cancelled') {
            try {
                const Notifications = new JsonDb('notifications');
                const allUsers = await new JsonDb('users').find({});
                const adminUser = allUsers.find(u => u.role === 'admin');
                if (adminUser) {
                    await Notifications.create({
                        user: adminUser._id,
                        message: `Cancellation Alert: Booking for ${booking.room?.name || 'Room'} cancelled by User.`,
                        type: 'warning',
                        read: false,
                        date: new Date()
                    });
                }
            } catch (notifyError) {
                console.error("Failed to create admin notification:", notifyError);
            }
        }

        res.json(updatedBooking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get logged in user bookings
// @route   GET /api/bookings/mybookings
// @access  Private
router.get('/mybookings', protect, async (req, res) => {
    try {
        // Filter by user ID
        console.log('--- DEBUG: GET /mybookings ---');
        console.log('Requesting User:', req.user._id);
        const bookings = await Booking.find({ user: req.user._id });
        console.log('Found Bookings:', bookings.length);

        // Manually populate room details
        const populatedBookings = await Promise.all(bookings.map(async (booking) => {
            try {
                if (!booking.room) return { ...booking, room: null };
                const room = await Room.findById(booking.room);
                return { ...booking, room: room || null };
            } catch (err) {
                console.error(`Error populating booking ${booking._id}:`, err);
                return { ...booking, room: null };
            }
        }));

        console.log('Populated Bookings returned:', populatedBookings.length);
        res.json(populatedBookings);
    } catch (error) {
        console.error('Error in /mybookings:', error);
        require('fs').appendFileSync('debug_errors.log', new Date().toISOString() + ' - ' + error.stack + '\n');
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private/Admin/Staff
router.get('/', protect, staff, async (req, res) => {
    try {
        const bookings = await Booking.find({});
        const users = await new JsonDb('users').find({});
        const rooms = await new JsonDb('rooms').find({});

        const populatedBookings = bookings.map(booking => {
            const user = users.find(u => u._id === booking.user);
            const room = rooms.find(r => r._id === booking.room);
            return {
                ...booking,
                user: user ? { name: user.name, email: user.email } : null,
                room: room ? { name: room.name, price: room.price } : null
            };
        });

        res.json(populatedBookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get bookings by user ID (Admin)
// @route   GET /api/bookings/user/:userId
// @access  Private/Admin
router.get('/user/:userId', protect, admin, async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.params.userId });

        // Populate room details
        const populatedBookings = await Promise.all(bookings.map(async (booking) => {
            try {
                if (!booking.room) return { ...booking, room: null };
                const room = await Room.findById(booking.room);
                return { ...booking, room: room || null };
            } catch (err) {
                return { ...booking, room: null };
            }
        }));

        res.json(populatedBookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
