const express = require('express');
const router = express.Router();
const JsonDb = require('../utils/jsonDb');
const Room = new JsonDb('rooms');
const { protect, admin, staff } = require('../middleware/authMiddleware');

// @desc    Fetch all rooms
// @route   GET /api/rooms
// @access  Public
router.get('/', async (req, res) => {
    try {
        let rooms = await Room.find({});

        // Filtering
        const { minPrice, maxPrice, type, amenities, minGuests, location } = req.query;

        // Price Filter
        if (minPrice) {
            rooms = rooms.filter(room => room.price >= Number(minPrice));
        }
        if (maxPrice) {
            rooms = rooms.filter(room => room.price <= Number(maxPrice));
        }

        // Type Filter
        if (type && type !== 'All') {
            rooms = rooms.filter(room => room.type === type);
        }

        // Guests Filter
        if (minGuests) {
            rooms = rooms.filter(room => room.maxGuests >= Number(minGuests));
        }

        // Location Filter (Fuzzy Search)
        if (location) {
            const locLower = location.toLowerCase();
            rooms = rooms.filter(room =>
                (room.location && room.location.toLowerCase().includes(locLower)) ||
                (room.city && room.city.toLowerCase().includes(locLower))
            );
        }

        // Amenities Filter (Must have ALL selected amenities)
        if (amenities) {
            const amenitiesList = Array.isArray(amenities) ? amenities : amenities.split(',');
            if (amenitiesList.length > 0) {
                rooms = rooms.filter(room => {
                    if (!room.features) return false;
                    return amenitiesList.every(amenity => room.features.includes(amenity));
                });
            }
        }

        res.json(rooms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Fetch single room
// @route   GET /api/rooms/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);
        if (room) {
            res.json(room);
        } else {
            res.status(404).json({ message: 'Room not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a room
// @route   POST /api/rooms
// @access  Private/Admin/Staff
router.post('/', protect, staff, async (req, res) => {
    const { name, type, price, description, images } = req.body;

    try {
        const createdRoom = await Room.create({
            name,
            type,
            price,
            description,
            images,
        });
        res.status(201).json(createdRoom);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update a room
// @route   PUT /api/rooms/:id
// @access  Private/Admin/Staff
router.put('/:id', protect, staff, async (req, res) => {
    const { name, type, price, description, availability, images } = req.body;

    try {
        // Find existing to preserve unused fields if any
        const room = await Room.findById(req.params.id);

        if (room) {
            const updates = {
                name: name || room.name,
                type: type || room.type,
                price: price || room.price,
                description: description || room.description,
                availability: availability !== undefined ? availability : room.availability,
                images: images || room.images,
            };

            const updatedRoom = await Room.update(req.params.id, updates);
            res.json(updatedRoom);
        } else {
            res.status(404).json({ message: 'Room not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete a room
// @route   DELETE /api/rooms/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (room) {
            await Room.delete(req.params.id);
            res.json({ message: 'Room removed' });
        } else {
            res.status(404).json({ message: 'Room not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a review
// @route   POST /api/rooms/:id/reviews
// @access  Private
router.post('/:id/reviews', protect, async (req, res) => {
    const { rating, comment } = req.body;

    try {
        const room = await Room.findById(req.params.id);

        if (room) {
            const review = {
                user: req.user._id,
                name: req.user.name,
                rating: Number(rating),
                comment,
                date: new Date(),
            };

            if (!room.reviewsList) {
                room.reviewsList = [];
            }

            room.reviewsList.push(review);

            room.reviews = room.reviewsList.length;
            room.rating =
                room.reviewsList.reduce((acc, item) => item.rating + acc, 0) /
                room.reviewsList.length;

            await Room.update(req.params.id, room);
            res.status(201).json({ message: 'Review added' });
        } else {
            res.status(404).json({ message: 'Room not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
