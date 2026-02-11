const JsonDb = require('./utils/jsonDb');
const Room = new JsonDb('rooms');

// LIST OF KNOWN, HIGH-QUALITY, VERIFIED UNSPLASH IDS FOR HOTELS
// These are static and will not change. They are chosen for aesthetic.
const MASTER_IMAGE_LIST = [
    // Luxury Rooms / Interiors
    '1611892440504-42a792e24d32', // Modern bedroom
    '1590490360182-c33d57733427', // Zen room
    '1566665797739-1674de7a421a', // Classic Suite
    '1505691938895-1758d7feb511', // Cozy bed
    '1596394516093-501ba68a0ba6', // Minimalist room
    '1591088398490-ddb875f6063b', // Bright airy room
    '1560448204629-c0332230d1c4', // Upscale suite
    '1631049307264-da0f29a2622e', // Luxury dark theme

    // Pools / Resorts / Exteriors
    '1566073771259-6a8506099945', // Resort Pool (Dark blue)
    '1542314831-068cd1dbfeeb',    // Bright Poolside
    '1571896349842-c804cf5b8810', // Modern Architecture
    '1520250497591-112f2f40a3f4', // Tropical Resort
    '1584132967434-53c0a6b7d1d8', // Beachfront
    '1514282401047-d79a71a590e8', // Maldives Water Villa
    '1551882547-ff40c63fe5fa',    // Tropical Greenery
    '1535827560551-73302b769633'  // Infinity Pool
];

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
    let imgIndex = 0;

    for (const country of countries) {
        for (let i = 0; i < 6; i++) {
            const city = pickRand(cities[country]);
            const type = pickRand(roomTypes);
            const price = Math.floor(Math.random() * 500) + 150;

            // Cycle through master list safely
            // We use 2 images per room
            const imgId1 = MASTER_IMAGE_LIST[imgIndex % MASTER_IMAGE_LIST.length];
            const imgId2 = MASTER_IMAGE_LIST[(imgIndex + 7) % MASTER_IMAGE_LIST.length]; // Offset for variety
            imgIndex++;

            // Quality parameters
            const qParams = "?auto=format&fit=crop&q=80&w=1000";

            rooms.push({
                name: `${type} at ${city} ${i + 1}`,
                type: type,
                price: price,
                description: `A secluded haven in ${city}, ${country}. Enjoy the finest service and amenities in this beautiful ${type}.`,
                isAvailable: true,
                features: pickRandMultiple(featuresList, 5),
                images: [
                    `https://images.unsplash.com/photo-${imgId1}${qParams}`,
                    `https://images.unsplash.com/photo-${imgId2}${qParams}`
                ],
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
        console.log('RESETTING DATABASE WITH CURATED LIST...');

        const existing = await Room.find({});
        console.log(`Found ${existing.length} existing rooms. Deleting...`);
        for (const r of existing) {
            await Room.delete(r._id);
        }

        console.log('Database Cleared. Seeding 60 rooms with verified images...');
        const newRooms = generateRooms();

        for (const room of newRooms) {
            await Room.create(room);
        }

        console.log('Success! Database reset.');
    } catch (err) {
        console.error('Error seeding data:', err);
    }
};

seedDB();
