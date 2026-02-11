const JsonDb = require('./utils/jsonDb');
const User = new JsonDb('users');

const cleanUsers = async () => {
    try {
        console.log('Starting User Cleanup...');
        const users = await User.find({});
        const uniqueUsers = new Map();

        // Keep the LATEST created user for each email (normalized)
        // Sort by createdAt descending first?
        // Actually, users.json usually appends, so last is newest.
        // Let's iterate backwards.

        for (let i = users.length - 1; i >= 0; i--) {
            const user = users[i];
            const emailLower = user.email.toLowerCase();

            if (!uniqueUsers.has(emailLower)) {
                // This is the latest one (since we go backwards)
                user.email = emailLower; // Ensure strictly lowercase in DB
                uniqueUsers.set(emailLower, user);
            } else {
                console.log(`Removing duplicate/older user: ${user.email} (ID: ${user._id})`);
            }
        }

        const cleanedList = Array.from(uniqueUsers.values()).reverse(); // Restore order roughly

        // Write back directly using internal _write if possible, or just overwrite the file using update/delete?
        // JsonDb doesn't have a 'replaceAll'. 
        // But we can just use fs here since we are a script.
        const fs = require('fs');
        const path = require('path');
        const filepath = path.join(__dirname, 'data/users.json');

        fs.writeFileSync(filepath, JSON.stringify(cleanedList, null, 2));

        console.log(`Cleanup Complete. Reduced users from ${users.length} to ${cleanedList.length}.`);

    } catch (error) {
        console.error('Cleanup Failed:', error);
    }
};

cleanUsers();
