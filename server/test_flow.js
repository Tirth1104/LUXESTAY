const jwt = require('jsonwebtoken');
const path = require('path');
const dotenv = require('dotenv');

// Load Env
dotenv.config({ path: path.join(__dirname, '.env') });

const JsonDb = require('./utils/jsonDb');
const User = new JsonDb('users');
const Booking = new JsonDb('bookings');

const JWT_SECRET = process.env.JWT_SECRET;
console.log('JWT_SECRET loaded:', !!JWT_SECRET);

const runTest = async () => {
    try {
        console.log('--- STARTING BACKEND TEST ---');

        // 1. Get a Real User
        const users = await User.find({});
        if (users.length === 0) throw new Error('No users found');
        const targetUser = users[users.length - 1]; // Get the last created user
        console.log(`Testing with User: ${targetUser.name} (${targetUser._id})`);

        // 2. Generate Token (Simulate Login)
        const token = jwt.sign({ id: targetUser._id }, JWT_SECRET, {
            expiresIn: '30d',
        });
        console.log('Generated Valid Token');

        // 3. Verify Token (Simulate Auth Middleware)
        const decoded = jwt.verify(token, JWT_SECRET);
        console.log(`Token Decoded ID: ${decoded.id}`);

        if (decoded.id !== targetUser._id) throw new Error('Token ID mismatch!');

        // 4. Simulate Booking Query (What the route does)
        console.log('Querying Bookings for this ID...');
        const bookings = await Booking.find({ user: decoded.id });
        console.log(`FOUND ${bookings.length} BOOKINGS.`);

        if (bookings.length > 0) {
            console.log('Sample Booking:', JSON.stringify(bookings[0], null, 2));
        } else {
            console.error('FAIL: Expected bookings but found none.');
        }

    } catch (error) {
        console.error('TEST FAILED:', error);
    }
};

runTest();
