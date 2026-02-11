const JsonDb = require('./utils/jsonDb');
const Room = new JsonDb('rooms');

const run = async () => {
    try {
        console.log('Starting Room Rating Migration...');
        const rooms = await Room.find({});
        let updatedCount = 0;

        for (const room of rooms) {
            // Generate random rating between 3.5 and 5.0
            // logic: (Math.random() * 1.5) + 3.5 -> 3.5 to 5.0
            // Round to 1 decimal place
            const rating = (Math.random() * 1.5) + 3.5;
            const formattedRating = Math.round(rating * 10) / 10;
            
            room.rating = formattedRating;
            
            // Also add review count?
            room.reviews = Math.floor(Math.random() * 50) + 5;

            await Room.update(room._id, room);
            updatedCount++;
        }

        console.log(`Updated ${updatedCount} rooms with ratings.`);

    } catch (error) {
        console.error('Error migrating ratings:', error);
    }
};

run();
