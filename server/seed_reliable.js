const JsonDb = require('./utils/jsonDb');
const Room = new JsonDb('rooms');

// SAFE URLS - These are the EXACT URLs currently working on the Home Page.
// We reuse them to GUARANTEE they load. Reliability > Variety for now.
const SAFE_IMAGES = [
    "https://images.unsplash.com/photo-1542314831-068cd1dbfefe?q=80&w=1000", // Classic Luxury (Hero)
    "https://images.unsplash.com/photo-1571896349842-c804cf5b8810?q=80&w=1000", // Modern (Hero)
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1000", // Resort (Hero)
    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=1000", // Beach (Hero)
    "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=1000", // Paris
    "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?q=80&w=1000", // Italy
    "https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1000", // Greece
    "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?q=80&w=1000", // Maldives
    "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?q=80&w=1000", // UAE (New Pool)
    "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1000", // Japan (New Temple)
    "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=1000", // Thailand
    "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?q=80&w=1000", // Australia
    "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?q=80&w=1000", // Brazil
    "https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?q=80&w=1000", // Mexico
    "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=1000", // Extra Bedroom
    "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=1000"  // Extra Bedroom
];

// Updated Countries matching Home.jsx EXACTLY (Swapped Spain -> Japan)
const countries = [
    'France', 'Italy', 'Japan', 'Greece', 'UAE', 'Maldives', 'Thailand', 'Australia', 'Brazil', 'Mexico'
];

const cities = {
    'France': ['Paris', 'Nice', 'Lyon'],
    'Italy': ['Rome', 'Venice', 'Florence'],
    'Japan': ['Tokyo', 'Kyoto', 'Osaka'], // Updated for Japan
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
    let imgIdx = 0;

    for (const country of countries) {
        for (let i = 0; i < 6; i++) {
            const city = pickRand(cities[country]);
            const type = pickRand(roomTypes);
            const price = Math.floor(Math.random() * 500) + 150;

            // Cycle SAFE images
            const url1 = SAFE_IMAGES[imgIdx % SAFE_IMAGES.length];
            const url2 = SAFE_IMAGES[(imgIdx + 5) % SAFE_IMAGES.length];
            imgIdx++;

            rooms.push({
                name: `${type} at ${city} ${i + 1}`,
                type: type,
                price: price,
                description: `Relax in ${city}, ${country}. Featuring premium service and iconic views.`,
                isAvailable: true,
                features: pickRandMultiple(featuresList, 5),
                images: [url1, url2],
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
        console.log('RESETTING DATABASE WITH 100% SAFE IMAGES...');

        const existing = await Room.find({});
        console.log(`Found ${existing.length} existing rooms. Deleting...`);
        for (const r of existing) {
            await Room.delete(r._id);
        }

        console.log('Database Cleared. Seeding 60 rooms (Japan included)...');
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
