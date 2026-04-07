const JsonDb = require('./utils/jsonDb');
const Room = new JsonDb('rooms');

// EMERGENCY REVERT: AI images failed. 
// SOLUTION: Massive curated library of REAL Unsplash IDs.
// Grouped by vibe to match countries.

const VIBE_CITY = [ // France, Italy, Japan, UAE
    '1542314831-068cd1dbfeeb', '1571896349842-c804cf5b8810', '1566073771259-6a8506099945',
    '1516483638261-f4dbaf036963', '1502602898657-3e91760cbb34', '1551882547-ff40c63fe5fa',
    '1560448204629-c0332230d1c4', '1520250497591-112f2f40a3f4', '1493976040374-85c8e12f0c0e',
    '1542051841857-5f90071e7989', '1512453979798-5ea904ac6605', '1445019980597-93fa8acb726c',
    '1480074568708-e7b720bb6fce', '1486304873000-235643847519', '1551918120-9739cb0305a8'
];

const VIBE_BEACH = [ // Maldives, Thailand, Mexico, Australia, Greece
    '1514282401047-d79a71a590e8', '1533105079780-92b9be482077', '1582268611958-ebfd161ef9cf',
    '1535827560551-73302b769633', '1584132967434-53c0a6b7d1d8', '1520250497591-112f2f40a3f4',
    '1437719417032-8595fd9e9dc6', '1468413253740-80348521a717', '1506953823976-52e1fdc0149f',
    '1540541338-62d944f1247d', '1470376612364-bc2aa0f620e9', '1507525428034-b723cf961d3e'
];

const VIBE_INTERIOR = [ // All (Second Image)
    '1611892440504-42a792e24d32', '1590490360182-c33d57733427', '1505691938895-1758d7feb511',
    '1566665797739-1674de7a421a', '1596394516093-501ba68a0ba6', '1591088398490-ddb875f6063b',
    '1598928506311-c55ded91a20c', '1522771753035-7a103a63f1f8', '1497366216548-37526070297c',
    '1497366811353-33a378dcec71', '1467479708688-29ae78116922', '1512918760513-0fed03b5d2b7'
];

const countries = [
    { name: 'France', type: 'CITY' },
    { name: 'Italy', type: 'CITY' },
    { name: 'Japan', type: 'CITY' }, // Ensuring Japan is included
    { name: 'UAE', type: 'CITY' },
    { name: 'Brazil', type: 'BEACH' }, // Vibrant
    { name: 'Greece', type: 'BEACH' },
    { name: 'Maldives', type: 'BEACH' },
    { name: 'Thailand', type: 'BEACH' },
    { name: 'Australia', type: 'BEACH' },
    { name: 'Mexico', type: 'BEACH' },
    { name: 'India', type: 'CITY' },
    { name: 'Germany', type: 'CITY' },
    { name: 'Canada', type: 'CITY' }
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
    'Mexico': ['Cancun', 'Tulum', 'Mexico City'],
    'India': ['Mumbai', 'Delhi', 'Jaipur'],
    'Germany': ['Berlin', 'Munich', 'Frankfurt'],
    'Canada': ['Toronto', 'Vancouver', 'Montreal']
};

const roomTypes = ['Single', 'Double', 'Suite', 'Deluxe', 'Penthouse'];
const featuresList = ['WiFi', 'Pool', 'Spa', 'Gym', 'Ocean View', 'Balcony', 'Breakfast', 'Bar', 'Parking', 'AC', 'Kitchen', 'Cinema'];

const pickRand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pickRandMultiple = (arr, n) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, n);
};

// Helper to reliably cycle mostly unique images
const getNextImage = (list, index) => {
    const id = list[index % list.length];
    return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=1000`;
};

const generateRooms = () => {
    const rooms = [];
    let cityIdx = 0;
    let beachIdx = 0;
    let interiorIdx = 0;

    for (const countryObj of countries) {
        const country = countryObj.name;
        // Create 6 rooms per country
        for (let i = 0; i < 6; i++) {
            const city = pickRand(cities[country]);
            const type = pickRand(roomTypes);
            const price = Math.floor(Math.random() * 500) + 150;

            // 1. Select Main Image based on Vibe
            let mainImgUrl;
            if (countryObj.type === 'CITY') {
                mainImgUrl = getNextImage(VIBE_CITY, cityIdx++);
            } else {
                mainImgUrl = getNextImage(VIBE_BEACH, beachIdx++);
            }

            // 2. Select Interior Image (Always room)
            const interiorImgUrl = getNextImage(VIBE_INTERIOR, interiorIdx++);

            rooms.push({
                name: `${type} at ${city} ${i + 1}`,
                type: type,
                price: price,
                description: `A stunning retreat in ${city}, ${country}. Enjoy the perfect blend of local culture and world-class luxury only at LuxeStay.`,
                isAvailable: true,
                features: pickRandMultiple(featuresList, 5),
                images: [mainImgUrl, interiorImgUrl],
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
        console.log('RESETTING DATABASE WITH MASSIVE UNSPLASH LIBRARY...');

        const existing = await Room.find({});
        console.log(`Found ${existing.length} existing rooms. Deleting...`);
        for (const r of existing) {
            await Room.delete(r._id);
        }

        console.log('Database Cleared. Seeding 60 rooms with high-variety Safe Images...');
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
