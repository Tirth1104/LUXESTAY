const JsonDb = require('./utils/jsonDb');
const Room = new JsonDb('rooms');
const crypto = require('crypto');

const countries = [
    {
        name: "Japan",
        data: [
            { name: "Tokyo Zen Suite", price: 650, type: "Suite", city: "Tokyo", desc: "Minimalist luxury in the heart of Shibuya." },
            { name: "Kyoto Ryokan", price: 800, type: "Villa", city: "Kyoto", desc: "Traditional experience with private onsen." }
        ]
    },
    {
        name: "UAE",
        data: [
            { name: "Burj View Penthouse", price: 1200, type: "Penthouse", city: "Dubai", desc: "Unmatched skyline views." },
            { name: "Palm Jumeirah Villa", price: 1500, type: "Villa", city: "Dubai", desc: "Private beach access." }
        ]
    },
    {
        name: "Maldives",
        data: [
            { name: "Overwater Bungalow", price: 2000, type: "Villa", city: "Malé", desc: "Direct ocean access and glass floors." },
            { name: "Sunset Beach Villa", price: 1800, type: "Villa", city: "Malé", desc: "Private pool on the sand." }
        ]
    },
    {
        name: "France",
        data: [
            { name: "Eiffel Tower Suite", price: 900, type: "Suite", city: "Paris", desc: "Romantic views of the Iron Lady." },
            { name: "Riviera Retreat", price: 1100, type: "Villa", city: "Nice", desc: "Mediterranean luxury." }
        ]
    },
    {
        name: "Italy",
        data: [
            { name: "Venetian Canal Palazzo", price: 850, type: "Suite", city: "Venice", desc: "Historic charm on the water." },
            { name: "Tuscan Vineyard Estate", price: 700, type: "Villa", city: "Florence", desc: "Rolling hills and fine wine." }
        ]
    }
];

const run = async () => {
    console.log('--- STARTING EXPANSION SEED ---');

    // Clear existing to avoid duplicates if re-run (optional, but safer for "clean" state)
    // await Room.write([]); 

    for (const country of countries) {
        console.log(`Seeding ${country.name}...`);
        for (const roomData of country.data) {
            await Room.create({
                name: roomData.name,
                type: roomData.type,
                price: roomData.price,
                description: `${roomData.desc} Experience the best of ${country.name}.`,
                location: country.name, // CRITICAL: Matches the filter
                city: roomData.city,
                images: [
                    `/images/hero/hero_${Math.floor(Math.random() * 5) + 1}.png` // Placeholder until AI gen
                ],
                amenities: ["WiFi", "Pool", "Spa", "Concierge"],
                rating: 4.9,
                reviews: 120
            });
        }
    }

    console.log('--- EXPANSION COMPLETE ---');
    console.log('All destination links should now work.');
};

run();
