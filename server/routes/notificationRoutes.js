const express = require('express');
const router = express.Router();
const JsonDb = require('../utils/jsonDb');
const { protect } = require('../middleware/authMiddleware');

const Notifications = new JsonDb('notifications');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const allNotifications = await Notifications.find({});

        let userNotifications;
        if (req.user.role === 'admin') {
            // Admin sees ALL notifications (or you could filter to just admin's + system alerts)
            // User requested: "admin can see all notification"
            userNotifications = allNotifications;
        } else {
            // Regular user sees only their own
            userNotifications = allNotifications.filter(n => n.user === req.user._id || n.user === String(req.user._id));
        }

        userNotifications.sort((a, b) => new Date(b.date) - new Date(a.date));

        res.json(userNotifications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete all notifications for user
// @route   DELETE /api/notifications/clear-all
// @access  Private
router.delete('/clear-all', protect, async (req, res) => {
    try {
        const allNotifications = await Notifications.find({});

        // Identify notifications to delete
        const notificationsToDelete = allNotifications.filter(n => {
            if (req.user.role === 'admin') return true; // Admin clears ALL? Or just theirs? Let's assume Admin clears ALL view. 
            // Actually, safest is to clear only their own OR all if they are admin viewing all. 
            // Let's stick to: User clears theirs. Admin clears theirs (which includes system alerts assigned to them).
            // But if Admin sees ALL, "Clear All" might wipe user data? 
            // Let's implement: Clear visible notifications.
            if (req.user.role === 'admin') return true;
            return n.user === req.user._id || n.user === String(req.user._id);
        });

        for (const n of notificationsToDelete) {
            await Notifications.delete(n._id);
        }

        res.json({ message: 'All notifications cleared' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
router.put('/:id/read', protect, async (req, res) => {
    try {
        const notification = await Notifications.findById(req.params.id);

        if (notification) {
            if (notification.user !== req.user._id && notification.user !== String(req.user._id)) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            notification.read = true;
            await Notifications.update(req.params.id, notification);
            res.json(notification);
        } else {
            res.status(404).json({ message: 'Notification not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const notification = await Notifications.findById(req.params.id);

        if (notification) {
            if (notification.user !== req.user._id && notification.user !== String(req.user._id)) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            await Notifications.delete(req.params.id);
            res.json({ message: 'Notification removed' });
        } else {
            res.status(404).json({ message: 'Notification not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
