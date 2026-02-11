const JsonDb = require('./utils/jsonDb');
const crypto = require('crypto');

const roomsDb = new JsonDb('rooms');
const usersDb = new JsonDb('users');
const bookingsDb = new JsonDb('bookings');

const clearData = async () => {
    // We'll just overwrite/reset by clearing files if we wanted, but JsonDb compliant way:
    // Actually JsonDb doesn't have a clear method, so we will just overwrite with new data if we could, 
    // but for now let's just append or maybe we should manually clear.
    // Since JsonDb reads from file, let's just define the data and create it.
    console.log('Seeding data...');
};

const seedData = async () => {
    // Rooms
    const roomTypes = ['Single', 'Double', 'Suite', 'Deluxe'];
    const images = [
        'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&q=80&w=1000',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1000',
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=1000',
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=1000'
    ];

    const rooms = [];
    for (let i = 1; i <= 10; i++) {
        const type = roomTypes[Math.floor(Math.random() * roomTypes.length)];
        rooms.push({
            name: `Room ${100 + i}`,
            type,
            price: Math.floor(Math.random() * 200) + 50,
            description: `A beautiful ${type} room with all amenities.`,
            images: [images[Math.floor(Math.random() * images.length)]],
            availability: Math.random() > 0.3 // 70% chance available
        });
    }

    for (const room of rooms) {
        await roomsDb.create(room);
    }
    console.log('Rooms seeded');

    // Users
    const users = [
        { name: 'Alice Johnson', email: 'alice@example.com', password: 'password123', role: 'user' },
        { name: 'Bob Smith', email: 'bob@example.com', password: 'password123', role: 'user' },
        { name: 'Charlie Brown', email: 'charlie@example.com', password: 'password123', role: 'user' },
        { name: 'Admin User', email: 'admin@example.com', password: 'password123', role: 'admin' }
    ];

    const createdUsers = [];
    for (const user of users) {
        // Simple hash simulation if we were using bcrypt in seed, but let's just store as is or assume dev env
        // server uses bcrypt, so these passwords won't work for login unless we hash them.
        // For now, let's just create them. If we need to login, we can register new ones.
        // Or we can rely on hashing logic if we import bcrypt.
        // Let's import bcryptjs
        const bcrypt = require('bcryptjs');
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);

        const newUser = await usersDb.create(user);
        createdUsers.push(newUser);
    }
    console.log('Users seeded');

    // Bookings
    const statuses = ['Confirmed', 'Pending', 'CheckedOut', 'Cancelled'];
    for (let i = 0; i < 15; i++) {
        const user = createdUsers[Math.floor(Math.random() * createdUsers.length)];
        // Assign a random room ID (fetching from DB would be better but we just created them, let's just generate dummy IDs or fetch all)
        // Let's fetch all rooms first
        const allRooms = await roomsDb.find({});
        const room = allRooms[Math.floor(Math.random() * allRooms.length)];

        const checkIn = new Date();
        checkIn.setDate(checkIn.getDate() + Math.floor(Math.random() * 30));
        const checkOut = new Date(checkIn);
        checkOut.setDate(checkOut.getDate() + Math.floor(Math.random() * 5) + 1);

        await bookingsDb.create({
            user: user._id,
            room: room._id,
            checkInDate: checkIn.toISOString(),
            checkOutDate: checkOut.toISOString(),
            totalPrice: room.price * 3, // Dummy calculation
            status: statuses[Math.floor(Math.random() * statuses.length)],
            paymentStatus: Math.random() > 0.5 ? 'Paid' : 'Pending'
        });
    }
    console.log('Bookings seeded');
};

seedData().catch(console.error);
