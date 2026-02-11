const JsonDb = require('./utils/jsonDb');
const Room = new JsonDb('rooms');

// Countries Configuration which matches the Home Page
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
    let uniqueSeed = 1000; // Starting seed to ensure uniqueness

    for (const country of countries) {
        // Create 6 rooms per country
        for (let i = 0; i < 6; i++) {
            const city = pickRand(cities[country]);
            const type = pickRand(roomTypes);
            const price = Math.floor(Math.random() * 500) + 150;

            // POLLINATIONS.AI GENERATION
            // We construct a strictly unique, descriptive prompt URL.
            // seed={uniqueId} ensures every single image is different.

            // Image 1: Bedroom Interior
            const prompt1 = `luxury hotel bedroom ${type} interior in ${city} ${country} photorealistic 4k bright`;
            const img1 = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt1)}?width=1024&height=768&nologo=true&seed=${uniqueSeed++}`;

            // Image 2: View / Exterior / Pool
            const prompt2 = `luxury hotel view balcony pool scenery in ${city} ${country} photorealistic 4k`;
            const img2 = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt2)}?width=1024&height=768&nologo=true&seed=${uniqueSeed++}`;

            rooms.push({
                name: `${type} at ${city} ${i + 1}`,
                type: type,
                price: price,
                description: `Experience the future of luxury in ${city}, ${country}. A fully AI-curated stay waiting for you.`,
                isAvailable: true,
                features: pickRandMultiple(featuresList, 5),
                images: [img1, img2],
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
        console.log('RESETTING DATABASE WITH AI-GENERATED UNIQUE IMAGES...');

        const existing = await Room.find({});
        console.log(`Found ${existing.length} existing rooms. Deleting...`);
        for (const r of existing) {
            await Room.delete(r._id);
        }

        console.log('Database Cleared. Seeding 60 rooms with Pollinations.ai...');
        const newRooms = generateRooms();

        for (const room of newRooms) {
            await Room.create(room);
        }

        console.log('Success! generated 60 rooms with 120 unique AI images.');
    } catch (err) {
        console.error('Error seeding data:', err);
    }
};

seedDB();
