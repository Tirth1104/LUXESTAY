const JsonDb = require('./utils/jsonDb');
const bcrypt = require('bcryptjs');

const User = new JsonDb('users');

const resetAdmin = async () => {
    try {
        console.log('Finding Admin user...');
        const users = await User.find({});
        const admin = users.find(u => u.role === 'admin');

        if (!admin) {
            console.log('No Admin found. Creating one...');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            await User.create({
                name: 'Admin User',
                email: 'admin@example.com',
                password: hashedPassword,
                role: 'admin'
            });
            console.log('Admin Created: admin@example.com / admin123');
        } else {
            console.log(`Found Admin: ${admin.email}. Resetting password...`);
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            await User.update(admin._id, { password: hashedPassword });
            console.log('Password Reset Success: admin@example.com / admin123');
        }

    } catch (error) {
        console.error('Error resetting admin:', error);
    }
};

resetAdmin();
