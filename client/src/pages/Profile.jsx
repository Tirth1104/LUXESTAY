import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Calendar, MapPin, CreditCard, Edit2, Heart, Star, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const Profile = () => {
    const { user } = useAuth();
    const [wishlist, setWishlist] = useState([]);
    const [loadingWishlist, setLoadingWishlist] = useState(true);

    useEffect(() => {
        const fetchWishlist = async () => {
            if (user) {
                try {
                    const { data } = await api.get('/users/wishlist');
                    setWishlist(data);
                } catch (error) {
                    console.error('Error fetching wishlist:', error);
                } finally {
                    setLoadingWishlist(false);
                }
            }
        };
        fetchWishlist();
    }, [user]);

    if (!user) return null;

    return (
        <div className="min-h-screen bg-background text-foreground relative overflow-hidden" style={{ paddingTop: '100px' }}>
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
            <div className="absolute -top-20 -right-20 w-96 h-96 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {/* Header Card */}
                    <div className="bg-card/50 backdrop-blur-xl rounded-3xl p-8 border border-border shadow-2xl relative overflow-hidden mb-8">
                        <div className="absolute top-0 w-full h-2 bg-gradient-to-r from-primary via-secondary to-accent" />

                        <div className="flex flex-col md:flex-row items-center gap-8">
                            <div className="relative group">
                                <div className="absolute -inset-1 bg-gradient-to-br from-primary to-secondary rounded-full opacity-75 blur group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                                <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-card shadow-xl">
                                    <img
                                        src={`https://ui-avatars.com/api/?name=${user?.name}&background=0D8ABC&color=fff`}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>

                            <div className="flex-1 text-center md:text-left space-y-2">
                                <h1 className="text-4xl font-bold text-foreground tracking-tight">{user?.name}</h1>
                                <p className="text-gray-400 font-medium flex items-center justify-center md:justify-start gap-2">
                                    <Mail size={16} className="text-primary" /> {user?.email}
                                </p>
                                <div className="flex items-center justify-center md:justify-start gap-4 mt-4">
                                    <span className="px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-semibold border border-primary/20">
                                        {user?.role === 'admin' ? 'Administrator' : 'Premium Member'}
                                    </span>
                                    <span className="text-gray-500 text-sm">Joined {new Date().getFullYear()}</span>
                                </div>
                            </div>

                            <div className="text-center md:text-right bg-white/5 p-6 rounded-2xl border border-white/10 min-w-[200px]">
                                <p className="text-sm text-gray-400 mb-1">Loyalty Points</p>
                                <h2 className="text-4xl font-bold text-secondary">{user.loyaltyPoints || 0}</h2>
                                <p className="text-xs text-green-400 mt-1">Silver Tier</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                        {/* Balance Card */}
                        <div className="col-span-1 md:col-span-2 bg-card/30 backdrop-blur-md rounded-3xl p-8 border border-border hover:border-primary/30 transition-colors group">
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-2xl font-bold">Personal Information</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-sm text-gray-400 ml-1">Full Name</label>
                                    <div className="flex items-center p-4 bg-white/5 rounded-2xl border border-white/5">
                                        <User className="w-5 h-5 text-gray-500 mr-3" />
                                        <span className="font-medium">{user.name}</span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-gray-400 ml-1">Email Address</label>
                                    <div className="flex items-center p-4 bg-white/5 rounded-2xl border border-white/5">
                                        <Mail className="w-5 h-5 text-gray-500 mr-3" />
                                        <span className="font-medium">{user.email}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-primary/80 to-secondary/80 rounded-3xl p-8 relative overflow-hidden flex flex-col justify-between text-white shadow-lg">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl -mr-16 -mt-16"></div>
                            <div className="relative z-10">
                                <h3 className="text-2xl font-bold mb-2">Wallet Balance</h3>
                                <div className="text-5xl font-bold mb-4">${user.walletBalance?.toLocaleString() || 0}</div>
                                <p className="text-white/80 text-sm">Use your balance to book rooms instantly.</p>
                            </div>
                            <button className="relative z-10 w-full mt-6 px-6 py-3 bg-white text-primary font-bold rounded-xl shadow-lg hover:shadow-xl hover:bg-gray-100 transition-all">
                                Add Funds
                            </button>
                        </div>
                    </div>

                    {/* Wishlist Section */}
                    <div>
                        <div className="flex items-center gap-3 mb-6">
                            <Heart className="w-6 h-6 text-red-500 fill-current" />
                            <h2 className="text-2xl font-bold">My Wishlist</h2>
                        </div>

                        {loadingWishlist ? (
                            <div className="flex justify-center py-12">
                                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                            </div>
                        ) : wishlist.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {wishlist.map((room) => (
                                    <Link to={`/rooms/${room._id}`} key={room._id} className="bg-card rounded-2xl overflow-hidden border border-border group hover:border-primary/50 transition-all hover:translate-y-[-5px]">
                                        <div className="relative h-48">
                                            <img src={room.images?.[0] || room.image} alt={room.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                            <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-xs font-bold text-white border border-white/10">
                                                ${room.price}/night
                                            </div>
                                        </div>
                                        <div className="p-5">
                                            <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors">{room.name}</h3>
                                            <p className="text-sm text-gray-400 mb-3 flex items-center"><MapPin size={14} className="mr-1" /> {room.location}</p>
                                            <div className="flex justify-between items-center text-sm">
                                                <div className="flex items-center text-secondary">
                                                    <Star size={14} fill="currentColor" className="mr-1" /> {room.rating || 4.8}
                                                </div>
                                                <span className="flex items-center text-primary font-bold group-hover:translate-x-1 transition-transform">
                                                    View Details <ArrowRight size={14} className="ml-1" />
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-card/30 rounded-3xl border border-white/5">
                                <Heart className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold mb-2">Your wishlist is empty</h3>
                                <p className="text-gray-400 mb-6">Save your favorite rooms to find them easily later.</p>
                                <Link to="/rooms" className="px-6 py-2 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-colors">
                                    Explore Rooms
                                </Link>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Profile;
