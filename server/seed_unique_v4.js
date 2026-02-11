const JsonDb = require('./utils/jsonDb');
const Room = new JsonDb('rooms');

// UNIQUE 1:1 MAPPING
// Every country has its OWN locally generated AI image.
// No sharing. No API calls.

const IMG_MAP = {
    'France': '/images/luxury_paris.png',
    'Italy': '/images/luxury_italy.png',
    'Japan': '/images/luxury_japan.png',
    'Greece': '/images/luxury_greece.png',
    'UAE': '/images/luxury_dubai.png',
    'Maldives': '/images/luxury_maldives.png',
    'Thailand': '/images/luxury_thailand.png',
    'Australia': '/images/luxury_australia.png',
    'Brazil': '/images/luxury_brazil.png',
    'Mexico': '/images/luxury_mexico.png'
};

const IMG_INTERIOR = '/images/luxury_interior.png'; // Common high-res interior

const countries = [
    'France', 'Italy', 'Japan', 'Greece', 'UAE', 'Maldives', 'Thailand', 'Australia', 'Brazil', 'Mexico'
];

const cities = {
    'France': ['Paris', 'Nice', 'Lyon'],
    'Italy': ['Rome', 'Venice', 'Florence'],
    'Japan': ['Tokyo', 'Kyoto', 'Osaka'],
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

    for (const country of countries) {
        for (let i = 0; i < 6; i++) {
            const city = pickRand(cities[country]);
            const type = pickRand(roomTypes);
            const price = Math.floor(Math.random() * 500) + 150;

            // STRICT UNIQUE MAPPING
            const mainImg = IMG_MAP[country];

            rooms.push({
                name: `${type} at ${city} ${i + 1}`,
                type: type,
                price: price,
                description: `A unique, AI-designed luxury experience in ${country}. Enjoy the bespoke atmosphere of ${city}.`,
                isAvailable: true,
                features: pickRandMultiple(featuresList, 5),
                images: [mainImg, IMG_INTERIOR], // Unique Country Image + Great Interior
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
        console.log('RESETTING DATABASE WITH 10 DISTINCT AI LOCAL IMAGES...');

        const existing = await Room.find({});
        console.log(`Found ${existing.length} existing rooms. Deleting...`);
        for (const r of existing) {
            await Room.delete(r._id);
        }

        console.log('Database Cleared. Seeding 60 rooms with unique country assets...');
        const newRooms = generateRooms();

        for (const room of newRooms) {
            await Room.create(room);
        }

        console.log('Success! Every country now has a unique locally generated image.');
    } catch (err) {
        console.error('Error seeding data:', err);
    }
};

seedDB();
