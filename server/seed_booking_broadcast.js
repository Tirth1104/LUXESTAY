const JsonDb = require('./utils/jsonDb');
const Booking = new JsonDb('bookings');
const User = new JsonDb('users');
const Room = new JsonDb('rooms');
const crypto = require('crypto');

const run = async () => {
    console.log('BROADCASTING BOOKING TO ALL "TIRTH" USERS...');

    // 1. Get the "Good" booking (The last one, confirmed)
    const allBookings = await Booking.find({});
    // We want the last one, which is the "Suite at Nice 1"
    const sourceBooking = allBookings[allBookings.length - 1];

    if (!sourceBooking) {
        console.log('No bookings to broadcast.');
        return;
    }

    console.log('Source Booking:', sourceBooking._id, 'for room', sourceBooking.room);

    // 2. Find all users that might be the user
    // (Name contains "Tirth", "Trth", "tirth")
    const allUsers = await User.find({});
    const targetUsers = allUsers.filter(u =>
        u.name.toLowerCase().includes('tirth') ||
        u.name.toLowerCase().includes('trth')
    );

    console.log(`Found ${targetUsers.length} target users.`);

    // 3. Duplicate proper booking for each target user
    for (const u of targetUsers) {
        if (u._id === sourceBooking.user) {
            console.log(`Skipping original owner: ${u.name}`);
            continue;
        }

        console.log(`Cloning booking for: ${u.name} (${u._id})`);

        await Booking.create({
            user: u._id, // Assign to this user
            room: sourceBooking.room,
            checkInDate: sourceBooking.checkInDate,
            checkOutDate: sourceBooking.checkOutDate,
            totalPrice: sourceBooking.totalPrice,
            status: sourceBooking.status || 'Confirmed',
            paymentStatus: sourceBooking.paymentStatus || 'Paid'
        });
    }

    console.log('Broadcast complete. All Tirths should see the booking.');
};

run();
