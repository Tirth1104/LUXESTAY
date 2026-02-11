const JsonDb = require('./utils/jsonDb');
const User = new JsonDb('users');
const Room = new JsonDb('rooms');
const Booking = new JsonDb('bookings');

const run = async () => {
    try {
        console.log('Starting Booking Reseed & Revenue Sync...');

        // 1. Load Data
        const users = await User.find({});
        const rooms = await Room.find({});

        // Filter out admin from potential bookers
        const customers = users.filter(u => u.role !== 'admin');
        const adminUser = users.find(u => u.role === 'admin');

        if (!adminUser) {
            console.error('No Admin User found!');
            return;
        }

        if (customers.length === 0 || rooms.length === 0) {
            console.error('Not enough users or rooms to seed bookings.');
            return;
        }

        // 2. Clear existing bookings
        // JsonDb doesn't have clear(), so we write empty array if we could, 
        // but we can just use the internal _write if we really wanted, 
        // or just rely on 'create' and ignore old ones? 
        // Better to clear. detailed delete or overwrite file.
        // Let's use fs to clear the file content to empty array.
        const fs = require('fs');
        const path = require('path');
        const bookingPath = path.join(__dirname, 'data/bookings.json');
        fs.writeFileSync(bookingPath, '[]'); // Hard reset

        console.log('Cleared existing bookings.');

        // 3. Generate Random Bookings
        let totalRevenue = 0;
        const statuses = ['Confirmed', 'Cancelled', 'CheckedOut', 'Confirmed', 'Confirmed']; // biases
        const bookingCount = 20;

        for (let i = 0; i < bookingCount; i++) {
            const user = customers[Math.floor(Math.random() * customers.length)];
            const room = rooms[Math.floor(Math.random() * rooms.length)];
            const status = statuses[Math.floor(Math.random() * statuses.length)];

            // Random dates in 2026
            const start = new Date(2026, Math.floor(Math.random() * 11), Math.floor(Math.random() * 28) + 1);
            const days = Math.floor(Math.random() * 5) + 1;
            const end = new Date(start);
            end.setDate(start.getDate() + days);

            const totalPrice = days * room.price;

            // Only add to revenue if valid status
            if (status !== 'Cancelled') {
                totalRevenue += totalPrice;
            }

            await Booking.create({
                user: user._id,
                room: room._id,
                checkInDate: start.toISOString().split('T')[0],
                checkOutDate: end.toISOString().split('T')[0],
                totalPrice,
                status,
                paymentStatus: 'Paid' // Assume paid
            });
        }

        console.log(`Created ${bookingCount} new bookings.`);
        console.log(`Calculated Total Revenue: $${totalRevenue}`);

        // 4. Create "Unknown User" / "Deleted Room" test cases? 
        // No, user wants valid data.

        // 5. Update Admin Wallet
        adminUser.walletBalance = totalRevenue;
        await User.update(adminUser._id, adminUser);
        console.log(`Updated Admin Wallet to $${totalRevenue}`);

    } catch (error) {
        console.error('Error reseeding:', error);
    }
};

run();
