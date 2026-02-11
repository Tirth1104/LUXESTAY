const JsonDb = require('./utils/jsonDb');

const run = async () => {
    try {
        console.log('Starting debug script...');

        const dbBookings = new JsonDb('bookings');
        const dbRooms = new JsonDb('rooms');
        const dbUsers = new JsonDb('users');

        console.log('Reading bookings...');
        const bookings = await dbBookings.find({});
        console.log(`Found ${bookings.length} bookings.`);

        console.log('Reading rooms...');
        const rooms = await dbRooms.find({});
        console.log(`Found ${rooms.length} rooms.`);

        console.log('Simulating population logic...');
        // Simulate the critical code in bookingRoutes.js
        const populatedBookings = await Promise.all(bookings.map(async (booking, index) => {
            try {
                // Ensure booking.room exists
                if (!booking.room) {
                    console.warn(`Booking at index ${index} (ID: ${booking._id}) has no room ID.`);
                    return booking;
                }

                const room = await dbRooms.findById(booking.room);
                if (!room) {
                    console.warn(`Room not found for booking ID: ${booking._id}, Room ID: ${booking.room}`);
                }
                return { ...booking, room: room || null };
            } catch (err) {
                console.error(`Error processing booking index ${index} (ID: ${booking?._id}):`, err);
                throw err;
            }
        }));

        console.log('Population successful!');
        console.log('Sample populated booking:', JSON.stringify(populatedBookings[0], null, 2));

    } catch (error) {
        console.error('CRITICAL ERROR:', error);
    }
};

run();
