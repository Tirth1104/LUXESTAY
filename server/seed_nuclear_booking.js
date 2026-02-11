const JsonDb = require('./utils/jsonDb');
const Booking = new JsonDb('bookings');
const User = new JsonDb('users');
const Room = new JsonDb('rooms');
const crypto = require('crypto');

const run = async () => {
    console.log('--- STARTING NUCLEAR BOOKING SEED ---');

    const allUsers = await User.find({});
    // Get a valid room
    const allRooms = await Room.find({});
    const targetRoom = allRooms.find(r => r.name.includes("Paris 2")) || allRooms[0];

    if (!targetRoom) {
        console.log('CRITICAL: No rooms found!');
        return;
    }

    console.log(`Target Room: ${targetRoom.name} (${targetRoom._id})`);
    console.log(`Found ${allUsers.length} total users.`);

    for (const u of allUsers) {
        console.log(`Creating verified booking for: ${u.name} (${u._id})`);

        await Booking.create({
            user: u._id,
            room: targetRoom._id,
            checkInDate: new Date().toISOString(),
            checkOutDate: new Date(Date.now() + 86400000 * 3).toISOString(), // 3 days from now
            totalPrice: targetRoom.price * 3,
            status: 'Confirmed',
            paymentStatus: 'Paid'
        });
    }

    console.log('--- NUCLEAR SEED COMPLETE ---');
    console.log('Every single user now has a guaranteed booking.');
};

run();
