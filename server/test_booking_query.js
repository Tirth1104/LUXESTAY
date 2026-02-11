const JsonDb = require('./utils/jsonDb');
const Booking = new JsonDb('bookings');
const Room = new JsonDb('rooms');
const User = new JsonDb('users');

const runTest = async () => {
    console.log('--- START DIAGNOSTIC ---');
    
    // 1. Fetch the user who made the last booking
    // User ID from manual inspection of bookings.json: "3a04ccd3-f693-4ebc-8e31-4beb38549138"
    const targetUserId = "3a04ccd3-f693-4ebc-8e31-4beb38549138";
    
    const user = await User.findById(targetUserId);
    console.log('User Found:', user ? `${user.name} (${user.email})` : 'NO MATCH');

    if (!user) {
        console.log('CRITICAL: User ID from booking does not exist in users.json!');
        // return; 
    }

    // 2. Query Bookings for this user
    console.log(`Querying bookings for user: ${targetUserId}`);
    const bookings = await Booking.find({ user: targetUserId });
    console.log(`Bookings Found: ${bookings.length}`);

    if (bookings.length > 0) {
        // 3. Try to popualte room
        const booking = bookings[bookings.length - 1]; // Get the last one
        console.log('Last Booking ID:', booking._id);
        console.log('Room ID referenced:', booking.room);

        const room = await Room.findById(booking.room);
        console.log('Room Found:', room ? room.name : 'NO MATCH (Orphaned)');
    } else {
        console.log('Why 0? Listing all booking user IDs:');
        const all = await Booking.find({});
        all.forEach(b => console.log(` - ${b.user}`));
    }
    
    console.log('--- END DIAGNOSTIC ---');
};

runTest();
