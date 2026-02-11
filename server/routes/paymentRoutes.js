const express = require('express');
const router = express.Router();
const JsonDb = require('../utils/jsonDb');
const Payment = new JsonDb('payments');
const Booking = new JsonDb('bookings');
const { protect } = require('../middleware/authMiddleware');


router.post('/', protect, async (req, res) => {
    const { bookingId, amount, method } = req.body;

    try {
        const booking = await Booking.findById(bookingId);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        const payment = await Payment.create({
            booking: bookingId,
            amount,
            method,
            status: 'Completed',
        });

        // Update booking status
        await Booking.update(bookingId, {
            paymentStatus: 'Paid',
            status: 'Confirmed'
        });

        res.status(201).json(payment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get payment by ID
// @route   GET /api/payments/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id);
        if (payment) {
            res.json(payment);
        } else {
            res.status(404).json({ message: 'Payment not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
