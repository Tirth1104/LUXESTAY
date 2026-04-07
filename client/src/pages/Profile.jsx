import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Calendar, MapPin, CreditCard, Heart, Star, ArrowRight, Clock, CheckCircle, XCircle, FileText, BedDouble, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import RoomCard from '../components/RoomCard';
import ConfirmationModal from '../components/ConfirmationModal';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'bookings', 'stays', 'wishlist'
    
    const [wishlist, setWishlist] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [debugInfo, setDebugInfo] = useState('');

    const [showCancelModal, setShowCancelModal] = useState(false);
    const [bookingToCancel, setBookingToCancel] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            if (user) {
                try {
                    setLoading(true);
                    const [wishlistRes, bookingsRes] = await Promise.allSettled([
                        api.get(`/users/wishlist?t=${new Date().getTime()}`),
                        api.get(`/bookings/mybookings?t=${new Date().getTime()}`)
                    ]);
                    
                    if (wishlistRes.status === 'fulfilled') {
                        setWishlist(wishlistRes.value.data);
                    } else {
                        console.error('Wishlist fetch failed:', wishlistRes.reason);
                        setDebugInfo((prev) => prev + ' | WL-Err: ' + String(wishlistRes.reason));
                    }

                    if (bookingsRes.status === 'fulfilled') {
                        const sortedBookings = bookingsRes.value.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                        setBookings(sortedBookings);
                    } else {
                        console.error('Bookings fetch failed:', bookingsRes.reason);
                        setDebugInfo((prev) => prev + ' | BK-Err: ' + String(bookingsRes.reason));
                    }
                } catch (error) {
                    console.error('Error fetching data:', error);
                    setDebugInfo((prev) => prev + ' | Catch: ' + String(error));
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchData();
    }, [user]);

    if (!user) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activeBookings = bookings.filter(b => b.status !== 'Cancelled' && new Date(b.checkOutDate) >= today);
    const pastBookings = bookings.filter(b => b.status === 'Cancelled' || new Date(b.checkOutDate) < today);

    const initiateCancel = (bookingId, price) => {
        setBookingToCancel({ _id: bookingId, price });
        setShowCancelModal(true);
    };

    const confirmCancelBooking = async () => {
        if (!bookingToCancel) return;
        try {
            await api.put(`/bookings/${bookingToCancel._id}/status`, { status: 'Cancelled' });
            setBookings(prev => prev.map(b => b._id === bookingToCancel._id ? { ...b, status: 'Cancelled' } : b));
            if (user && updateUser) {
                updateUser({ ...user, walletBalance: (user.walletBalance || 0) + bookingToCancel.price });
            }
            setShowCancelModal(false);
        } catch (error) {
            console.error('Error cancelling booking:', error);
            alert("Failed to cancel booking.");
        }
    };

    const handlePrintInvoice = (booking) => {
        const printWindow = window.open('', '', 'width=800,height=800');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Invoice - ${booking._id}</title>
                    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
                    <style>
                        body { font-family: 'Inter', sans-serif; padding: 60px; color: #1a1a1a; max-width: 800px; margin: 0 auto; background: #fff; }
                        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #eaeaea; padding-bottom: 30px; margin-bottom: 40px; }
                        .logo-container { display: flex; flex-direction: column; }
                        .logo { font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: #000; letter-spacing: -0.5px; }
                        .logo span { color: #8b5cf6; }
                        .company-details { font-size: 12px; color: #666; margin-top: 5px; line-height: 1.5; }
                        .title { font-family: 'Playfair Display', serif; font-size: 48px; margin: 0; font-weight: 400; color: #111; letter-spacing: -1px; }
                        .invoice-meta { text-align: right; }
                        .label { font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; color: #888; margin-bottom: 4px; font-weight: 600; }
                        .billing-section { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 50px; background: #fafafa; padding: 30px; border-radius: 12px; }
                        .property-details { margin-bottom: 50px; border: 1px solid #eaeaea; border-radius: 12px; overflow: hidden; }
                        .table-header { display: grid; grid-template-columns: 2fr 1fr 1fr; background: #f4f4f5; padding: 15px 20px; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #555; font-weight: 600; }
                        .table-row { display: grid; grid-template-columns: 2fr 1fr 1fr; padding: 25px 20px; border-bottom: 1px solid #eaeaea; align-items: center; }
                        .property-name { font-size: 18px; font-weight: 600; margin-bottom: 4px; }
                        .property-type { font-size: 13px; color: #666; }
                        .duration { font-size: 14px; color: #333; }
                        .total-section { display: flex; justify-content: flex-end; margin-top: 30px; padding-top: 20px; }
                        .total-box { background: #111; color: #fff; padding: 30px 40px; border-radius: 12px; min-width: 250px; }
                        .total-label { font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #a1a1aa; margin-bottom: 8px; }
                        .total-amount { font-size: 36px; font-weight: 700; letter-spacing: -1px; margin-bottom: 15px; }
                        .status { display: inline-flex; align-items: center; padding: 6px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
                        .status.confirmed { background: rgba(16, 185, 129, 0.2); color: #10b981; }
                        .status.cancelled { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
                        .status.pending { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }
                        .footer { margin-top: 80px; text-align: center; font-size: 13px; color: #888; border-top: 1px solid #eaeaea; padding-top: 30px; line-height: 1.6; }
                        @media print { body { padding: 0; background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; } .total-box { background: #111 !important; color: #fff !important; } .billing-section { background: #fafafa !important; } }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="logo-container">
                            <div class="logo">LUXE<span>STAY</span></div>
                            <div class="company-details">123 Luxury Avenue, Suite 100<br>Beverly Hills, CA 90210<br>support@luxestay.com</div>
                        </div>
                        <div class="invoice-meta">
                            <h1 class="title">INVOICE</h1>
                            <div style="margin-top: 10px; color: #666; font-size: 14px;">Receipt #${booking._id.slice(-8).toUpperCase()}</div>
                        </div>
                    </div>
                    <div class="billing-section">
                        <div>
                            <div class="label">Billed To</div>
                            <div style="font-size: 18px; margin-bottom: 4px; font-weight:500;">${user?.name || 'Guest'}</div>
                            <div style="color: #666;">${user?.email || ''}</div>
                        </div>
                        <div>
                            <div class="label">Booking Date</div>
                            <div style="margin-bottom: 15px;">${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                            <div class="label">Status</div>
                            <span class="status ${booking.status.toLowerCase()}">${booking.status.toUpperCase()}</span>
                        </div>
                    </div>
                    <div class="property-details">
                        <div class="table-header"><div>Property Description</div><div>Duration</div><div style="text-align: right;">Rate</div></div>
                        <div class="table-row">
                            <div><div class="property-name">${booking.room?.name || 'Unknown Room'}</div><div class="property-type">${booking.room?.type || 'Standard'}</div></div>
                            <div class="duration">${new Date(booking.checkInDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — ${new Date(booking.checkOutDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                            <div style="text-align: right; font-weight: 500;">$${booking.room?.price?.toLocaleString() || booking.totalPrice}/stay</div>
                        </div>
                    </div>
                    <div class="total-section">
                        <div class="total-box">
                            <div class="total-label">Total Amount Paid</div>
                            <div class="total-amount">$${booking.totalPrice?.toLocaleString()}</div>
                        </div>
                    </div>
                    <div class="footer"><strong>Thank you for choosing LuxeStay.</strong><br>We hope you have an incredible experience.</div>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    const renderBookings = (bookingsList, isPast) => {
        if (bookingsList.length === 0) {
            return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20 bg-card rounded-3xl border border-border">
                    <BedDouble className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">No {isPast ? 'past stays' : 'active bookings'}</h2>
                    <p className="text-muted-foreground mb-8">You don't have any {isPast ? 'past stays' : 'upcoming trips'} right now.</p>
                    <Link to="/rooms" className="px-8 py-3 bg-foreground text-background font-bold rounded-full hover:bg-muted transition-colors">Find a Stay</Link>
                </motion.div>
            );
        }

        return (
            <div className="space-y-6">
                {bookingsList.map((booking, index) => (
                    <motion.div key={booking._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="bg-card/50 backdrop-blur-md rounded-3xl overflow-hidden border border-border hover:border-primary/30 transition-all">
                        <div className="flex flex-col md:flex-row">
                            <div className="md:w-1/3 lg:w-1/4 relative h-48 md:h-auto overflow-hidden">
                                <img src={booking.room?.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80'} alt="Room" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
                            </div>
                            <div className="flex-1 p-6 md:p-8 flex flex-col justify-between">
                                <div>
                                    <div className="flex flex-col sm:flex-row justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-2xl font-bold text-foreground mb-1">{booking.room?.name || 'Unknown Room'}</h3>
                                            <p className="text-muted-foreground text-sm flex items-center"><MapPin className="w-4 h-4 mr-1" /> Booking ID: <span className="font-mono ml-1">#{booking._id.slice(-8)}</span></p>
                                        </div>
                                        <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center ${booking.status === 'Confirmed' ? 'bg-green-500/10 text-green-500' : booking.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-red-500/10 text-red-500'}`}>
                                            {booking.status}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                        <div className="bg-background rounded-xl p-3 border border-border">
                                            <span className="text-xs text-muted-foreground block mb-1">Check-In</span>
                                            <span className="font-medium flex items-center"><Calendar className="w-4 h-4 mr-2 text-primary" />{new Date(booking.checkInDate).toLocaleDateString()}</span>
                                        </div>
                                        <div className="bg-background rounded-xl p-3 border border-border">
                                            <span className="text-xs text-muted-foreground block mb-1">Check-Out</span>
                                            <span className="font-medium flex items-center"><Calendar className="w-4 h-4 mr-2 text-primary" />{new Date(booking.checkOutDate).toLocaleDateString()}</span>
                                        </div>
                                        <div className="bg-background rounded-xl p-3 border border-border">
                                            <span className="text-xs text-muted-foreground block mb-1">Total Price</span>
                                            <span className="font-medium flex items-center"><CreditCard className="w-4 h-4 mr-2 text-primary" />${booking.totalPrice?.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col sm:flex-row justify-end items-center pt-6 border-t border-border gap-3">
                                    {!isPast && booking.status !== 'Cancelled' && (
                                        <button onClick={() => initiateCancel(booking._id, booking.totalPrice)} className="px-4 py-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 text-sm font-bold flex items-center">
                                            <XCircle className="w-4 h-4 mr-2" /> Cancel Booking
                                        </button>
                                    )}
                                    <button onClick={() => handlePrintInvoice(booking)} className="px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 text-sm font-bold flex items-center">
                                        <FileText className="w-4 h-4 mr-2" /> Invoice
                                    </button>
                                    <Link to={`/rooms/${booking.room?._id}`} className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 flex items-center">
                                        View Room <ArrowRight className="w-4 h-4 ml-1" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-background text-foreground relative overflow-hidden" style={{ paddingTop: '100px' }}>
            <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
            <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
                {/* Profile Header */}
                <div className="bg-card/80 backdrop-blur-xl rounded-3xl p-8 border border-border shadow-2xl relative overflow-hidden mb-8">
                    <div className="absolute top-0 w-full h-2 bg-gradient-to-r from-primary via-secondary to-accent" />
                    <div className="flex flex-col md:flex-row items-center gap-8">
                        <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-card shadow-xl">
                            <img src={`https://ui-avatars.com/api/?name=${user?.name}&background=1a1a1a&color=fff`} alt="Profile" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 text-center md:text-left">
                            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">{user?.name}</h1>
                            <p className="text-muted-foreground font-medium flex items-center justify-center md:justify-start gap-2 mb-4">
                                <Mail size={16} /> {user?.email}
                            </p>
                            <span className="px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-semibold border border-primary/20">
                                {user?.role === 'admin' ? 'Administrator' : 'Premium Member'}
                            </span>
                        </div>
                        {activeTab === 'overview' && (
                            <div className="text-center md:text-right bg-background p-6 rounded-2xl border border-border min-w-[200px]">
                                <p className="text-sm text-muted-foreground mb-1">Wallet Balance</p>
                                <h2 className="text-4xl font-bold text-primary">${user.walletBalance?.toLocaleString() || 0}</h2>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation Tabs */}
                <div className="flex overflow-x-auto space-x-2 sm:space-x-4 mb-8 custom-scrollbar pb-2">
                    {[
                        { id: 'overview', label: 'Overview', icon: User },
                        { id: 'bookings', label: 'Active Bookings', icon: Calendar },
                        { id: 'stays', label: 'Past Stays', icon: Clock },
                        { id: 'wishlist', label: 'Liked Rooms', icon: Heart }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-primary text-white shadow-lg' : 'bg-card text-muted-foreground hover:bg-muted border border-border'}`}
                        >
                            <tab.icon size={18} /> {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <AnimatePresence mode="wait">
                    {loading ? (
                        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div></div>
                    ) : (
                        <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                            {activeTab === 'overview' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-card rounded-3xl p-8 border border-border">
                                        <h2 className="text-2xl font-bold mb-6">Personal Details</h2>
                                        <div className="space-y-6">
                                            <div>
                                                <label className="text-sm text-muted-foreground block mb-2">Full Name</label>
                                                <div className="p-4 bg-background rounded-xl border border-border font-medium">{user.name}</div>
                                            </div>
                                            <div>
                                                <label className="text-sm text-muted-foreground block mb-2">Email Address</label>
                                                <div className="p-4 bg-background rounded-xl border border-border font-medium">{user.email}</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-br from-primary/90 to-secondary/90 rounded-3xl p-8 text-white relative overflow-hidden shadow-lg flex flex-col justify-between">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                                        <div className="relative z-10">
                                            <h3 className="text-2xl font-bold mb-2">Luxe Wallet</h3>
                                            <div className="text-5xl font-bold mb-4">${user.walletBalance?.toLocaleString() || 0}</div>
                                            <p className="text-white/80">Use your secure balance to book luxury stays instantly without additional card fees.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'bookings' && renderBookings(activeBookings, false)}
                            
                            {activeTab === 'stays' && renderBookings(pastBookings, true)}

                            {activeTab === 'wishlist' && (
                                wishlist.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {wishlist.map((room, index) => <RoomCard key={room._id} room={room} index={index} />)}
                                    </div>
                                ) : (
                                    <div className="text-center py-20 bg-card rounded-3xl border border-border">
                                        <SearchX className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                                        <h2 className="text-2xl font-bold mb-2">No liked rooms yet</h2>
                                        <p className="text-muted-foreground mb-8">Save your favorite rooms to find them easily later.</p>
                                        <Link to="/rooms" className="px-8 py-3 bg-foreground text-background font-bold rounded-full hover:bg-muted transition-colors">Explore Rooms</Link>
                                    </div>
                                )
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <ConfirmationModal isOpen={showCancelModal} onClose={() => setShowCancelModal(false)} onConfirm={confirmCancelBooking} title="Cancel Booking" message="Are you sure you want to cancel this booking? This action is irreversible and the amount will be refunded to your wallet." type="danger" icon={XCircle} />
        </div>
    );
};

export default Profile;
