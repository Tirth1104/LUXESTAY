const fs = require('fs');
const path = require('path');

// Paths
const usersPath = path.join(__dirname, 'data', 'users.json');
const roomsPath = path.join(__dirname, 'data', 'rooms.json');
const bookingsPath = path.join(__dirname, 'data', 'bookings.json');

// UUID Generator
const { v4: uuidv4 } = require('uuid');

const seedUniversalBookings = async () => {
    try {
        // 1. Read Users
        if (!fs.existsSync(usersPath)) throw new Error("Users file not found!");
        const users = JSON.parse(fs.readFileSync(usersPath, 'utf-8'));

        // 2. Read Rooms & Pick a Valid One (Paris 2)
        if (!fs.existsSync(roomsPath)) throw new Error("Rooms file not found!");
        const rooms = JSON.parse(fs.readFileSync(roomsPath, 'utf-8'));

        // Find "Suite at Paris 2" or fallback to first room
        const targetRoom = rooms.find(r => r.name === "Suite at Paris 2") || rooms[0];

        if (!targetRoom) throw new Error("No rooms available to book!");
        console.log(`Using Room: ${targetRoom.name} (${targetRoom._id})`);

        // 3. Read Existing Bookings
        let bookings = [];
        if (fs.existsSync(bookingsPath)) {
            bookings = JSON.parse(fs.readFileSync(bookingsPath, 'utf-8'));
        }

        console.log(`Current Bookings: ${bookings.length}`);
        let newBookingsCount = 0;

        // 4. Create Booking for EACH User (if they don't have one)
        users.forEach(user => {
            // Check if user already has a booking? 
            // Actually, let's just GIVE them one to be 100% sure.
            // But avoid duplicates if they already have one for THIS room.

            // For this fix, I will force add a specific "Re-Verification Booking"

            const newBooking = {
                _id: uuidv4(),
                user: user._id,
                room: targetRoom._id,
                checkInDate: new Date().toISOString(), // Today
                checkOutDate: new Date(Date.now() + 86400000 * 3).toISOString(), // 3 Days later
                totalPrice: targetRoom.price * 3,
                status: 'Confirmed',
                paymentStatus: 'Paid',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            bookings.push(newBooking);
            newBookingsCount++;
            console.log(`+ Added booking for user: ${user.name} (${user.email})`);
        });

        // 5. Save Bookings
        fs.writeFileSync(bookingsPath, JSON.stringify(bookings, null, 2));
        console.log(`SUCCESS: Added ${newBookingsCount} bookings.`);
        console.log(`Total Bookings: ${bookings.length}`);

    } catch (error) {
        console.error("ERROR Seeding Universal Bookings:", error);
    }
};

seedUniversalBookings();
