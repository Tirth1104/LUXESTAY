const jwt = require('jsonwebtoken');
require('dotenv').config({ path: './.env' });

const run = async () => {
    try {
        // User ID from users.json (Tirth)
        const userId = "c5ae4452-542b-43a0-a8bd-5f8d029a81c5";
        const token = jwt.sign({ id: userId }, "some_super_secret_key_123", { expiresIn: '30d' });
        
        console.log('Generated Token:', token);

        console.log('Hitting API...');
        const response = await fetch('http://localhost:5000/api/bookings/mybookings', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('Status:', response.status);
        if (!response.ok) {
            const text = await response.text();
            console.log('Error Body:', text);
        } else {
            const data = await response.json();
            console.log('Success - Data Length:', data.length);
        }

    } catch (error) {
        console.error('Fetch Error:', error);
    }
};

run();
