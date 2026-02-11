const JsonDb = require('./utils/jsonDb');
const User = new JsonDb('users');
const Booking = new JsonDb('bookings');

const run = async () => {
    try {
        console.log('Starting Wallet Randomization & Revenue Sync...');
        const users = await User.find({});
        const bookings = await Booking.find({});

        // 1. Calculate Total Revenue (Sum of all valid bookings)
        // We consider active revenue as any booking that is NOT Cancelled.
        let totalRevenue = 0;
        bookings.forEach(b => {
            if (b.status !== 'Cancelled' && b.totalPrice) {
                totalRevenue += b.totalPrice;
            }
        });
        console.log(`Calculated Total System Revenue: $${totalRevenue}`);

        // 2. Update Users
        for (const user of users) {
            if (user.role === 'admin') {
                user.walletBalance = totalRevenue;
                console.log(`[ADMIN] ${user.email}: Set to $${totalRevenue}`);
            } else {
                // Random amount between 2000 and 10000
                const randomBalance = Math.floor(Math.random() * (10000 - 2000 + 1)) + 2000;
                user.walletBalance = randomBalance;
                console.log(`[USER]  ${user.email}: Set to $${randomBalance}`);
            }
            await User.update(user._id, user);
        }

        console.log('Update Complete.');
    } catch (error) {
        console.error('Error:', error);
    }
};

run();
