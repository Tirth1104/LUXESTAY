import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import { Wallet, Award, CalendarDays, Settings, Shield, ArrowRight, TrendingUp, Bell } from 'lucide-react';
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

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-[#0a0a0a]">
                <div className="relative w-20 h-20">
                    <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#050505] text-white p-4 sm:p-8 overflow-hidden relative font-sans" style={{ paddingTop: '100px' }}>
            {/* Ambient Animated Background Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] mix-blend-screen pointer-events-none animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary/20 blur-[120px] mix-blend-screen pointer-events-none animate-pulse" style={{ animationDelay: '2s' }}></div>

            <motion.div 
                className="max-w-7xl mx-auto relative z-10"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Welcome Hero */}
                <motion.div variants={itemVariants} className="mb-10 p-8 rounded-3xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 backdrop-blur-xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/30 to-secondary/30 blur-[60px] opacity-50 rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
                    
                    <div>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60 mb-2">
                            Welcome back, {user?.name?.split(' ')[0] || user?.name}
                        </h1>
                        <p className="text-gray-400 text-lg">Ready for your next luxury escape?</p>
                    </div>
                    
                    <div className="mt-6 md:mt-0 flex items-center bg-black/40 rounded-full p-2 border border-white/5 shadow-inner">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white font-bold text-xl shadow-[0_0_20px_rgba(var(--primary),0.4)]">
                            {user?.name?.charAt(0)}
                        </div>
                        <div className="px-4 pr-6">
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Status</p>
                            <p className="font-semibold text-primary">{user?.role === 'admin' ? 'Super Admin' : 'Premium Elite'}</p>
                        </div>
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <motion.div variants={itemVariants} className="group relative bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-primary/50">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex items-center justify-between mb-6">
                            <h3 className="text-lg font-medium text-gray-300">Wallet Balance</h3>
                            <div className="p-3 bg-primary/10 rounded-2xl group-hover:bg-primary/20 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.05)]">
                                <Wallet className="w-6 h-6 text-primary drop-shadow-[0_0_8px_rgba(var(--primary),0.8)]" />
                            </div>
                        </div>
                        <div className="relative z-10 flex items-end justify-between">
                            <div>
                                <span className="text-4xl font-extrabold text-white tracking-tight">${user?.walletBalance?.toLocaleString() || 0}</span>
                                <div className="flex items-center text-green-400 text-sm mt-2 font-medium">
                                    <TrendingUp className="w-4 h-4 mr-1" />
                                    <span>+12.5% this month</span>
                                </div>
                            </div>
                            <button className="text-sm px-4 py-2 bg-primary/20 hover:bg-primary text-primary hover:text-white rounded-xl font-semibold transition-all">Top Up</button>
                        </div>
                    </motion.div>

                    <motion.div variants={itemVariants} className="group relative bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-secondary/50">
                        <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex items-center justify-between mb-6">
                            <h3 className="text-lg font-medium text-gray-300">Reward Points</h3>
                            <div className="p-3 bg-secondary/10 rounded-2xl group-hover:bg-secondary/20 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.05)]">
                                <Award className="w-6 h-6 text-secondary drop-shadow-[0_0_8px_rgba(var(--secondary),0.8)]" />
                            </div>
                        </div>
                        <div className="relative z-10 flex items-end justify-between">
                            <div>
                                <span className="text-4xl font-extrabold text-white tracking-tight">2,450</span>
                                <p className="text-sm text-gray-400 mt-2 font-medium">Lifetime earnings</p>
                            </div>
                            <button className="text-sm px-4 py-2 bg-secondary/20 hover:bg-secondary text-secondary hover:text-white rounded-xl font-semibold transition-all">Redeem</button>
                        </div>
                    </motion.div>

                    <motion.div variants={itemVariants} className="group relative bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-accent/50">
                        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex items-center justify-between mb-6">
                            <h3 className="text-lg font-medium text-gray-300">Total Bookings</h3>
                            <div className="p-3 bg-accent/10 rounded-2xl group-hover:bg-accent/20 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.05)]">
                                <CalendarDays className="w-6 h-6 text-accent drop-shadow-[0_0_8px_rgba(var(--accent),0.8)]" />
                            </div>
                        </div>
                        <div className="relative z-10 flex items-end justify-between">
                            <div>
                                <span className="text-4xl font-extrabold text-white tracking-tight">{stats.myBookings}</span>
                                <p className="text-sm text-gray-400 mt-2 font-medium">Past & upcoming</p>
                            </div>
                            <Link to="/my-bookings" className="text-sm px-4 py-2 bg-accent/20 hover:bg-accent text-accent hover:text-white rounded-xl font-semibold transition-all">View All</Link>
                        </div>
                    </motion.div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Recent Bookings */}
                    <motion.div variants={itemVariants} className="lg:col-span-2 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-6 xl:p-8 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-50"></div>
                        
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl md:text-2xl font-bold text-white flex items-center">
                                <span className="bg-primary/20 p-2 rounded-lg mr-3"><Bell className="w-5 h-5 text-primary" /></span>
                                Recent Bookings
                            </h2>
                            <Link to="/my-bookings" className="group flex items-center text-sm font-medium text-gray-400 hover:text-primary transition-colors">
                                View History 
                                <ArrowRight className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>

                        {recentBookings.length === 0 ? (
                            <div className="text-center py-16 bg-black/20 rounded-2xl border border-white/5 border-dashed">
                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CalendarDays className="w-8 h-8 text-gray-500" />
                                </div>
                                <p className="text-lg text-gray-300 font-medium">No bookings yet</p>
                                <p className="text-gray-500 mb-6">Your next adventure awaits.</p>
                                <Link to="/rooms" className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary-hover hover:scale-105 transition-all shadow-lg shadow-primary/30 inline-block">
                                    Explore Rooms
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {recentBookings.map((booking, i) => (
                                    <motion.div 
                                        key={booking._id} 
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.1 * i }}
                                        className="group flex flex-col sm:flex-row sm:items-center p-4 rounded-2xl bg-black/40 border border-white/5 hover:border-primary/40 hover:bg-white/5 transition-all cursor-pointer relative overflow-hidden"
                                    >
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-secondary scale-y-0 group-hover:scale-y-100 transition-transform origin-top"></div>
                                        
                                        <div className="h-[72px] w-24 sm:w-[72px] rounded-xl bg-gray-800 overflow-hidden shrink-0 mb-4 sm:mb-0 sm:mr-5">
                                            <img src={booking.room?.images?.[0] || booking.room?.image || "https://images.unsplash.com/photo-1566073771259-6a8506099945"} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                        </div>
                                        
                                        <div className="flex-1">
                                            <h4 className="text-lg font-bold text-white mb-1">{booking.room?.name || "Luxury Suite"}</h4>
                                            <div className="flex items-center text-sm text-gray-400">
                                                <CalendarDays className="w-4 h-4 mr-2 text-primary" />
                                                <span>{new Date(booking.checkInDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})} - {new Date(booking.checkOutDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="sm:text-right mt-4 sm:mt-0 flex flex-row sm:flex-col items-center sm:items-end justify-between">
                                            <p className="text-xl font-extrabold text-white mb-2">${booking.totalPrice?.toLocaleString()}</p>
                                            <span className={`px-3 py-1 text-xs font-bold rounded-lg ${
                                                booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400 border border-green-500/20' : 
                                                booking.status === 'Cancelled' ? 'bg-red-500/20 text-red-400 border border-red-500/20' :
                                                'bg-yellow-500/20 text-yellow-400 border border-yellow-500/20'
                                            }`}>
                                                {booking.status?.toUpperCase()}
                                            </span>
                                        </div>
                                    </motion.div>
                                ))}
                                <div className="pt-4 text-center">
                                    <Link to="/my-bookings" className="text-sm font-semibold text-gray-400 hover:text-white transition-colors border-b border-transparent hover:border-white pb-1">View Full History</Link>
                                </div>
                            </div>
                        )}
                    </motion.div>

                    {/* Account Security & Info */}
                    <motion.div variants={itemVariants} className="bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-6 xl:p-8 flex flex-col">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-bold text-white">Account Security</h2>
                            <Link to="/profile" className="p-2 hover:bg-white/10 rounded-xl transition-colors bg-white/5 text-gray-300">
                                <Settings className="w-5 h-5" />
                            </Link>
                        </div>

                        <div className="space-y-4 mb-6 flex-1">
                            <div className="p-5 bg-black/40 rounded-2xl border border-white/5 relative overflow-hidden group">
                                <div className="absolute -right-6 -top-6 w-24 h-24 bg-green-500/10 rounded-full blur-xl group-hover:bg-green-500/20 transition-colors"></div>
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="font-semibold text-white flex items-center">
                                        <Shield className="w-4 h-4 text-green-400 mr-2" /> Security Status
                                    </h4>
                                    <span className="text-green-400 text-[10px] font-bold px-2 py-1 bg-green-500/10 rounded mx-1">EXCELLENT</span>
                                </div>
                                <p className="text-sm text-gray-400">Password is strong and 2FA is recommended for extra protection.</p>
                            </div>

                            <div className="p-5 bg-black/40 rounded-2xl border border-white/5">
                                <h4 className="font-semibold text-white mb-3 text-sm text-gray-400 uppercase tracking-wider text-[11px]">Primary Details</h4>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Email</p>
                                        <p className="text-sm font-medium text-gray-200 truncate">{user?.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Membership Date</p>
                                        <p className="text-sm font-medium text-gray-200">October 12, 2024</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button className="w-full py-3 bg-gradient-to-r from-white/5 to-white/10 hover:from-white/10 hover:to-white/20 border border-white/10 rounded-xl font-medium text-sm transition-all text-white shadow-lg flex items-center justify-center">
                            Manage Preferences
                        </button>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default Dashboard;
