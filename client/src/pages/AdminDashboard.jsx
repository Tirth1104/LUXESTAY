import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, BedDouble, Calendar, DollarSign, Activity, TrendingUp } from 'lucide-react';
import api from '../api/axios';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        users: 0,
        rooms: 0,
        bookings: 0,
        revenue: 0,
        occupancy: 0
    });
    const [loading, setLoading] = useState(true);

    const [chartData, setChartData] = useState([]);
    const [days, setDays] = useState([]);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [usersRes, roomsRes, bookingsRes] = await Promise.all([
                    api.get('/users'),
                    api.get('/rooms'),
                    api.get('/bookings')
                ]);

                const bookings = bookingsRes.data;

                // Calculate Total Revenue
                const totalRevenue = bookings.reduce((acc, b) => {
                    return b.status === 'Confirmed' ? acc + (b.totalPrice || 0) : acc;
                }, 0);

                // Calculate Active Bookings & Occupancy
                const activeBookings = bookings.filter(b => b.status === 'Confirmed' || b.status === 'Checked-in').length;
                const occupancyRate = roomsRes.data.length > 0 ? (activeBookings / roomsRes.data.length) * 100 : 0;

                setStats({
                    users: usersRes.data.length,
                    rooms: roomsRes.data.length,
                    bookings: bookings.length,
                    revenue: totalRevenue,
                    occupancy: Math.min(occupancyRate, 100).toFixed(1)
                });

                // Calculate Last 7 Days Revenue
                const last7Days = [...Array(7)].map((_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() - (6 - i));
                    return d;
                });

                const last7DesFormatted = last7Days.map(d => d.toLocaleDateString('en-US', { weekday: 'short' }));

                const revenueData = last7Days.map(date => {
                    const dateStr = date.toISOString().split('T')[0];
                    return bookings
                        .filter(b => b.status !== 'Cancelled' && b.createdAt.startsWith(dateStr))
                        .reduce((sum, b) => sum + (b.totalPrice || 0), 0);
                });

                // Normalize for Chart Height (Percent)
                const maxVal = Math.max(...revenueData, 100); // Avoid div by zero
                const normalizedData = revenueData.map(val => (val / maxVal) * 100);

                setDays(last7DesFormatted);
                setChartData(normalizedData);

            } catch (error) {
                console.error('Error fetching dashboard stats:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen pt-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground p-4 sm:p-8" style={{ paddingTop: '100px' }}>
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
                        <p className="text-gray-400">Welcome back, Administrator.</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <div className="bg-card p-6 rounded-2xl border border-white/5 hover:border-primary/50 transition-colors group">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-gray-400">Total Users</h3>
                            <Users className="text-primary group-hover:scale-110 transition-transform" />
                        </div>
                        <p className="text-3xl font-bold">{stats.users}</p>
                        <Link to="/admin/users" className="text-sm text-primary mt-2 inline-block hover:underline">Manage Users</Link>
                    </div>

                    <div className="bg-card p-6 rounded-2xl border border-white/5 hover:border-blue-500/50 transition-colors group">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-gray-400">Total Rooms</h3>
                            <BedDouble className="text-blue-500 group-hover:scale-110 transition-transform" />
                        </div>
                        <p className="text-3xl font-bold">{stats.rooms}</p>
                        <Link to="/admin/rooms" className="text-sm text-blue-400 mt-2 inline-block hover:underline">Manage Rooms</Link>
                    </div>

                    <div className="bg-card p-6 rounded-2xl border border-white/5 hover:border-purple-500/50 transition-colors group">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-gray-400">Bookings</h3>
                            <Calendar className="text-purple-500 group-hover:scale-110 transition-transform" />
                        </div>
                        <p className="text-3xl font-bold">{stats.bookings}</p>
                        <Link to="/admin/bookings" className="text-sm text-purple-400 mt-2 inline-block hover:underline">View Bookings</Link>
                    </div>

                    <div className="bg-card p-6 rounded-2xl border border-white/5 hover:border-green-500/50 transition-colors group">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-gray-400">Revenue</h3>
                            <DollarSign className="text-green-500 group-hover:scale-110 transition-transform" />
                        </div>
                        <p className="text-3xl font-bold">${stats.revenue.toLocaleString()}</p>
                        <span className="text-sm text-green-400 mt-2 inline-block flex items-center">
                            <TrendingUp size={14} className="mr-1" /> +12.5% vs last month
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Revenue Chart */}
                    <div className="lg:col-span-2 bg-card rounded-3xl p-8 border border-white/10">
                        <h2 className="text-xl font-bold mb-6 flex items-center">
                            <Activity className="mr-2 text-primary" /> Weekly Revenue Activity
                        </h2>

                        <div className="h-64 flex items-end justify-between gap-4 mt-8">
                            {chartData.map((value, index) => (
                                <div key={index} className="flex-1 flex flex-col items-center gap-2 group">
                                    <div className="w-full bg-white/5 rounded-t-lg relative h-full flex items-end overflow-hidden">
                                        <div
                                            className="w-full bg-gradient-to-t from-primary/50 to-primary transition-all duration-1000 ease-out group-hover:from-primary group-hover:to-accent"
                                            style={{ height: `${value}%` }}
                                        ></div>
                                    </div>
                                    <span className="text-sm text-gray-400 font-medium">{days[index]}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* System Status / Occupancy */}
                    <div className="bg-card rounded-3xl p-8 border border-white/10 flex flex-col justify-between">
                        <div>
                            <h2 className="text-xl font-bold mb-6">Occupancy Rate</h2>
                            <div className="relative w-48 h-48 mx-auto mb-6">
                                <svg className="w-full h-full" viewBox="0 0 100 100">
                                    <circle
                                        className="text-white/5 stroke-current"
                                        strokeWidth="10"
                                        cx="50"
                                        cy="50"
                                        r="40"
                                        fill="transparent"
                                    ></circle>
                                    <circle
                                        className="text-primary progress-ring__circle stroke-current transition-all duration-1000 ease-out"
                                        strokeWidth="10"
                                        strokeLinecap="round"
                                        cx="50"
                                        cy="50"
                                        r="40"
                                        fill="transparent"
                                        strokeDasharray={`${2 * Math.PI * 40}`}
                                        strokeDashoffset={`${2 * Math.PI * 40 * (1 - stats.occupancy / 100)}`}
                                        transform="rotate(-90 50 50)"
                                    ></circle>
                                    <text x="50" y="50" fontFamily="Verdana" fontSize="20" textAnchor="middle" alignmentBaseline="middle" fill="white" fontWeight="bold">{stats.occupancy}%</text>
                                </svg>
                            </div>
                            <p className="text-center text-gray-400">Current hotel occupancy based on active bookings.</p>
                        </div>

                        <div className="mt-8 space-y-4">
                            <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
                                <span>System Status</span>
                                <span className="flex items-center text-green-400 font-bold text-sm">
                                    <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
                                    Operational
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
