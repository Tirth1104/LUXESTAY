const JsonDb = require('./utils/jsonDb');
const Room = new JsonDb('rooms');

// FINAL STRATEGY: 15 UNIQUE LOCAL ASSETS
// We map them to the 6 rooms per country to ensure
// NO two rooms in the same country look the same.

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

const COMMON_ASSETS = [
    '/images/luxury_interior.png',
    '/images/luxury_bar.png',
    '/images/luxury_gym.png',
    '/images/luxury_restaurant.png',
    '/images/luxury_spa.png',
    '/images/luxury_lounge.png'
];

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
        // We cycle through our assets for the 6 rooms
        // Room 1: The Iconic Country View (e.g. Eiffel Tower)
        // Room 2: Luxury Interior
        // Room 3: Luxury Bar
        // Room 4: Luxury Restaurant
        // Room 5: Luxury Spa
        // Room 6: Luxury Gym/Lounge
        
        const assets = [
            IMG_MAP[country], // 0: Unique Country View
            COMMON_ASSETS[0], // 1: Interior
            COMMON_ASSETS[1], // 2: Bar
            COMMON_ASSETS[3], // 3: Restaurant
            COMMON_ASSETS[4], // 4: Spa
            COMMON_ASSETS[2]  // 5: Gym
        ];

        for (let i = 0; i < 6; i++) {
            const city = pickRand(cities[country]);
            const type = pickRand(roomTypes);
            const price = Math.floor(Math.random() * 500) + 150;
            
            // Primary Image from our specific cycle
            const mainImg = assets[i % assets.length];
            
            // Secondary Image (Interior or Lounge)
            const secImg = (i === 1) ? assets[0] : COMMON_ASSETS[5]; 

            rooms.push({
                name: `${type} at ${city} ${i+1}`,
                type: type,
                price: price,
                description: `Experience ultimate luxury at our ${city} location. Featuring world-class amenities and AI-curated designs.`,
                isAvailable: true,
                features: pickRandMultiple(featuresList, 5),
                images: [mainImg, secImg], 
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
        console.log('RESETTING DATABASE WITH 15 UNIQUE LOCAL ASSETS...');
        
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
        
        console.log('Success! Every room in a country list now has a unique look.');
    } catch (err) {
        console.error('Error seeding data:', err);
    }
};

seedDB();
