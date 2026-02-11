import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import { BedDouble, CalendarCheck, CheckCircle, Clock, ArrowRight, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalRooms: 0,
        availableRooms: 0,
        myBookings: 0,
        activeBookings: 0
    });
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [roomsRes, bookingsRes] = await Promise.all([
                    api.get('/rooms'),
                    api.get('/bookings/mybookings')
                ]);

                const rooms = roomsRes.data;
                const bookings = bookingsRes.data;
                const available = rooms.filter(r => r.availability !== false).length;
                const active = bookings.filter(b => b.status !== 'Cancelled' && b.status !== 'CheckedOut').length;

                setStats({
                    totalRooms: rooms.length,
                    availableRooms: available,
                    myBookings: bookings.length,
                    activeBookings: active
                });

                setRecentBookings(bookings.slice(0, 3));
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-black">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground p-4 sm:p-8" style={{ paddingTop: '100px' }}>
            <div className="max-w-7xl mx-auto">
                {/* Welcome Hero - Simplified for semantic theme */}
                <div className="mb-12">
                    <h1 className="text-3xl font-bold text-foreground">My Dashboard</h1>
                    <p className="text-gray-400 mt-2">Welcome back, {user?.name}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="bg-card p-6 rounded-2xl border border-border hover:border-primary/30 transition-colors">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-400">Wallet Balance</h3>
                            <div className="p-3 bg-primary/10 rounded-xl">
                                <Wallet className="w-6 h-6 text-primary" />
                            </div>
                        </div>
                        <div className="flex items-end justify-between">
                            <div>
                                <span className="text-4xl font-bold text-foreground">${user?.walletBalance?.toLocaleString()}</span>
                                <p className="text-sm text-gray-400 mt-1">Available funds</p>
                            </div>
                            <button onClick={() => alert("Top-up feature coming soon!")} className="text-sm text-primary hover:text-primary-hover font-medium">Top Up</button>
                        </div>
                    </div>

                    <div className="bg-card p-6 rounded-2xl border border-border hover:border-primary/30 transition-colors">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-400">Reward Points</h3>
                            <div className="p-3 bg-secondary/10 rounded-xl">
                                <Award className="w-6 h-6 text-secondary" />
                            </div>
                        </div>
                        <div className="flex items-end justify-between">
                            <div>
                                <span className="text-4xl font-bold text-foreground">2,450</span>
                                <p className="text-sm text-gray-400 mt-1">Lifetime earnings</p>
                            </div>
                            <button className="text-sm text-secondary hover:text-secondary-hover font-medium">Redeem</button>
                        </div>
                    </div>

                    <div className="bg-card p-6 rounded-2xl border border-border hover:border-primary/30 transition-colors">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-400">Total Bookings</h3>
                            <div className="p-3 bg-accent/10 rounded-xl">
                                <CalendarDays className="w-6 h-6 text-accent" />
                            </div>
                        </div>
                        <div className="flex items-end justify-between">
                            <div>
                                <span className="text-4xl font-bold text-foreground">{bookings.length}</span>
                                <p className="text-sm text-gray-400 mt-1">Past & upcoming</p>
                            </div>
                            <Link to="/my-bookings" className="text-sm text-accent hover:text-accent-hover font-medium">View All</Link>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Bookings */}
                    <div className="bg-card rounded-2xl border border-border p-6 overflow-hidden">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-foreground">Recent Bookings</h2>
                            <Link to="/my-bookings" className="px-4 py-2 bg-background/50 rounded-lg text-sm font-medium hover:bg-background transition-colors">View All</Link>
                        </div>

                        {bookings.length === 0 ? (
                            <div className="text-center py-12 text-gray-400">
                                <p>No bookings found.</p>
                                <Link to="/rooms" className="text-primary hover:underline mt-2 inline-block">Book a room</Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {bookings.slice(0, 3).map(booking => (
                                    <div key={booking._id} className="flex items-center p-4 rounded-xl bg-background/30 border border-border hover:border-primary/30 transition-all">
                                        <div className="h-12 w-12 rounded-lg bg-gray-700/50 overflow-hidden mr-4">
                                            <img src={booking.room?.image || "https://images.unsplash.com/photo-1566073771259-6a8506099945"} alt="" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-foreground">{booking.room?.name}</h4>
                                            <p className="text-xs text-gray-400">{new Date(booking.checkInDate).toLocaleDateString()} - {new Date(booking.checkOutDate).toLocaleDateString()}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-primary">${booking.totalPrice?.toLocaleString()}</p>
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${booking.status === 'confirmed' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'
                                                }`}>
                                                {booking.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Account Info */}
                    <div className="bg-card rounded-2xl border border-border p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-foreground">Account Status</h2>
                            <Link to="/profile" className="p-2 hover:bg-background rounded-lg transition-colors">
                                <Settings className="w-5 h-5 text-gray-400" />
                            </Link>

                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center p-4 bg-background/30 rounded-xl border border-border">
                                <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white font-bold text-xl mr-4">
                                    {user?.name?.charAt(0)}
                                </div>
                                <div>
                                    <h4 className="font-bold text-foreground">{user?.name}</h4>
                                    <p className="text-sm text-gray-400">{user?.email}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-background/30 rounded-xl border border-border">
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Membership</p>
                                    <span className="font-bold text-foreground uppercase">{user?.role === 'admin' ? 'Administrator' : 'Premium Member'}</span>
                                </div>
                                <div className="p-4 bg-background/30 rounded-xl border border-border">
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Since</p>
                                    <span className="font-bold text-foreground">2024</span>
                                </div>
                            </div>

                            <div className="p-4 bg-background/30 rounded-xl border border-border flex items-center justify-between">
                                <div className="flex items-center">
                                    <Shield className="w-5 h-5 text-green-500 mr-3" />
                                    <div>
                                        <p className="text-sm font-bold text-foreground">System Operational</p>
                                        <p className="text-xs text-gray-400">All services running smoothly</p>
                                    </div>
                                </div>
                                <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
