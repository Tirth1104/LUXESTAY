const JsonDb = require('./utils/jsonDb');
const User = new JsonDb('users');

const migrateWallet = async () => {
    try {
        console.log('Starting Wallet Migration...');
        const users = await User.find({});
        let count = 0;

        for (const user of users) {
            if (user.walletBalance === undefined) {
                await User.update(user._id, { ...user, walletBalance: 10000 });
                count++;
                console.log(`Updated wallet for: ${user.email}`);
            }
        }

        console.log(`Migration Complete. Updated ${count} users.`);
    } catch (error) {
        console.error('Migration Failed:', error);
    }
};

migrateWallet();
