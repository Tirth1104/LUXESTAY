const JsonDb = require('./utils/jsonDb');
const Room = new JsonDb('rooms');

// Countries configuration
const countries = [
    'France', 'Italy', 'Spain', 'Greece', 'UAE', 'Maldives', 'Thailand', 'Australia', 'Brazil', 'Mexico'
];

const cities = {
    'France': ['Paris', 'Nice', 'Lyon'],
    'Italy': ['Rome', 'Venice', 'Florence'],
    'Spain': ['Barcelona', 'Madrid', 'Ibiza'],
    'Greece': ['Santorini', 'Mykonos', 'Athens'],
    'UAE': ['Dubai', 'Abu Dhabi'],
    'Maldives': ['Male', 'Maafushi'],
    'Thailand': ['Bangkok', 'Phuket', 'Chiang Mai'],
    'Australia': ['Sydney', 'Melbourne', 'Gold Coast'],
    'Brazil': ['Rio de Janeiro', 'Sao Paulo'],
    'Mexico': ['Cancun', 'Tulum', 'Mexico City']
};

const roomTypes = ['Single', 'Double', 'Suite', 'Deluxe', 'Penthouse'];
const featuresList = ['WiFi', 'Pool', 'Spa', 'Gym', 'Ocean View', 'Balcony', 'Breakfast', 'Bar', 'Parking', 'AC', 'Kitchen', 'Cinema'];

const pickRand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pickRandMultiple = (arr, n) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, n);
};

const generateRooms = () => {
    const rooms = [];
    let lockId = 1; // Start lock ID to ensure uniqueness

    for (const country of countries) {
        // Create 6 rooms per country
        for (let i = 0; i < 6; i++) {
            const city = pickRand(cities[country]);
            const type = pickRand(roomTypes);
            const price = Math.floor(Math.random() * 500) + 150;

            // USE LOREMFLICKR with LOCK for consistency and reliability
            // Keywords: country, hotel, luxury to ensure relevance
            // Size: 800x600 for good quality
            const imageUrl = `https://loremflickr.com/800/600/${country},hotel,luxury/all?lock=${lockId++}`;
            const featureImg = `https://loremflickr.com/800/600/${country},room,interior/all?lock=${lockId++}`;

            rooms.push({
                name: `${type} at ${city} ${i + 1}`,
                type: type,
                price: price,
                description: `Experience the magic of ${city}, ${country}. This stunning ${type} features world-class amenities and breathtaking views.`,
                isAvailable: true,
                features: pickRandMultiple(featuresList, 5),
                images: [imageUrl, featureImg],
                maxGuests: type === 'Single' ? 1 : (type === 'Double' ? 2 : 6),
                location: country,
                city: city,
                availability: true
            });
        }
    }
    return rooms;
};

const seedDB = async () => {
    try {
        console.log('RESETTING DATABASE WITH LOREMFLICKR IMAGES...');

        const existing = await Room.find({});
        console.log(`Found ${existing.length} existing rooms. Deleting...`);
        for (const r of existing) {
            await Room.delete(r._id);
        }

        console.log('Database Cleared. Seeding 60 rooms...');
        const newRooms = generateRooms();

        for (const room of newRooms) {
            await Room.create(room);
        }

        console.log('Success! Database populated with guaranteed images.');
    } catch (err) {
        console.error('Error seeding data:', err);
    }
};

seedDB();
