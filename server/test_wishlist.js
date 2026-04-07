async function test() {
    try {
        const loginRes = await fetch('http://localhost:5000/api/auth/login', { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'tirth1111@gmail.com', password: 'password123' }) 
        });
        const loginData = await loginRes.json();
        const token = loginData.token;

        const wishlistRes = await fetch('http://localhost:5000/api/users/wishlist', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log('WISHLIST:', await wishlistRes.json());
        
        const bookingRes = await fetch('http://localhost:5000/api/bookings/mybookings', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log('BOOKINGS:', await bookingRes.json());
    } catch (e) {
        console.error('Error:', e);
    }
}
test();
