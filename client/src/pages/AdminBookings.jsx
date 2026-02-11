import { useState, useEffect } from 'react';
import api from '../api/axios';

const AdminBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [revenue, setRevenue] = useState(0);
    const [activeTab, setActiveTab] = useState('booked'); // 'booked', 'pending', 'history', 'all'

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const { data } = await api.get('/bookings');
            // Filter out cancelled bookings as per user request
            const activeBookings = data.filter(booking => booking.status !== 'Cancelled');

            // Sort by latest booking first (Descending order of creation)
            activeBookings.sort((a, b) => new Date(b.createdAt || b.checkInDate) - new Date(a.createdAt || a.checkInDate));

            setBookings(activeBookings);
            calculateRevenue(activeBookings);
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateRevenue = (data) => {
        const total = data.reduce((acc, booking) => {
            if (booking.status === 'Confirmed' && booking.room?.price) {
                // Calculate nights
                const start = new Date(booking.checkInDate);
                const end = new Date(booking.checkOutDate);
                const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
                return acc + (booking.room.price * (nights > 0 ? nights : 1));
            }
            return acc;
        }, 0);
        setRevenue(total);
    };

    const handleStatusChange = async (id, status) => {
        try {
            await api.put(`/bookings/${id}/status`, { status });
            fetchBookings();
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const getFilteredBookings = () => {
        let filtered = bookings;
        if (activeTab === 'booked') {
            filtered = bookings.filter(b => b.status === 'Confirmed' || b.status === 'Checked-in');
        } else if (activeTab === 'pending') {
            filtered = bookings.filter(b => b.status === 'Pending');
        } else if (activeTab === 'history') {
            filtered = bookings.filter(b => b.status === 'Checked-out');
        }
        // 'all' returns everything matching the initial filter (non-cancelled)
        return filtered;
    };

    if (loading) return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    const filteredBookings = getFilteredBookings();

    return (
        <div className="min-h-screen bg-background text-foreground p-4 sm:p-8" style={{ paddingTop: '100px' }}>
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-foreground">Manage Bookings</h1>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-card p-6 rounded-2xl border border-border">
                        <p className="text-gray-400 text-sm uppercase">Total Revenue</p>
                        <p className="text-2xl font-bold text-foreground">${revenue.toLocaleString()}</p>
                    </div>
                    <div className="bg-card p-6 rounded-2xl border border-border">
                        <p className="text-gray-400 text-sm uppercase">Active Bookings</p>
                        <p className="text-2xl font-bold text-foreground">{bookings.filter(b => b.status === 'Confirmed' || b.status === 'Checked-in').length}</p>
                    </div>
                    <div className="bg-card p-6 rounded-2xl border border-border">
                        <p className="text-gray-400 text-sm uppercase">Pending Requests</p>
                        <p className="text-2xl font-bold text-foreground">{bookings.filter(b => b.status === 'Pending').length}</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex space-x-4 mb-6 border-b border-white/10 pb-2">
                    <button
                        onClick={() => setActiveTab('booked')}
                        className={`pb-2 px-1 text-sm font-medium transition-colors relative ${activeTab === 'booked' ? 'text-primary' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Booked / Active
                        {activeTab === 'booked' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full"></span>}
                    </button>
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`pb-2 px-1 text-sm font-medium transition-colors relative ${activeTab === 'pending' ? 'text-primary' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Pending
                        {activeTab === 'pending' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full"></span>}
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`pb-2 px-1 text-sm font-medium transition-colors relative ${activeTab === 'history' ? 'text-primary' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        History (Checked-out)
                        {activeTab === 'history' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full"></span>}
                    </button>
                    <button
                        onClick={() => setActiveTab('all')}
                        className={`pb-2 px-1 text-sm font-medium transition-colors relative ${activeTab === 'all' ? 'text-primary' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        All Bookings
                        {activeTab === 'all' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full"></span>}
                    </button>
                </div>

                <div className="bg-card rounded-2xl border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-background/50 text-gray-400 uppercase text-sm">
                                <tr>
                                    <th className="px-6 py-4 font-medium">Guest</th>
                                    <th className="px-6 py-4 font-medium">Room</th>
                                    <th className="px-6 py-4 font-medium">Dates</th>
                                    <th className="px-6 py-4 font-medium">Amount</th>
                                    <th className="px-6 py-4 font-medium">Status</th>
                                    <th className="px-6 py-4 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredBookings.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="p-8 text-center text-gray-400">
                                            No bookings found in this category.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredBookings.map((booking) => (
                                        <tr key={booking._id} className="hover:bg-background/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                                                        {booking.user?.name?.charAt(0) || 'U'}
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-foreground">{booking.user?.name || 'Unknown User'}</div>
                                                        <div className="text-xs text-gray-400">{booking.user?.email || 'No Email'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-foreground">{booking.room?.name || 'Unknown Room'}</td>
                                            <td className="px-6 py-4 text-gray-400 text-sm">
                                                <div>In: {new Date(booking.checkInDate).toLocaleDateString()}</div>
                                                <div>Out: {new Date(booking.checkOutDate).toLocaleDateString()}</div>
                                            </td>
                                            <td className="px-6 py-4 font-bold text-foreground">${booking.totalPrice}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${booking.status === 'Confirmed' ? 'bg-green-500/10 text-green-500' :
                                                    booking.status === 'Checked-in' ? 'bg-blue-500/10 text-blue-500' :
                                                        booking.status === 'Cancelled' ? 'bg-red-500/10 text-red-500' :
                                                            booking.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-500' :
                                                                'bg-gray-500/10 text-gray-500'
                                                    }`}>
                                                    {booking.status.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="p-6 text-right">
                                                <select
                                                    value={booking.status}
                                                    onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                                                    className="bg-background/50 border border-border text-foreground text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2.5 hover:bg-background/80 transition-colors cursor-pointer outline-none shadow-lg "
                                                >
                                                    <option value="Pending">Pending</option>
                                                    <option value="Confirmed">Confirmed</option>
                                                    <option value="Checked-in">Checked-in</option>
                                                    <option value="Checked-out">Checked-out</option>
                                                    <option value="Cancelled">Cancelled</option>
                                                </select>
                                            </td>
                                        </tr>
                                    )))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminBookings;
