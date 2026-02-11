import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, CreditCard, Clock, CheckCircle, AlertCircle, ArrowRight, BedDouble, MapPin, FileText, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

import ConfirmationModal from '../components/ConfirmationModal';

const MyBookings = () => {
    const { user, updateUser } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Modal State
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [bookingToCancel, setBookingToCancel] = useState(null);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            // Add timestamp to bypass cache
            const { data } = await api.get(`/bookings/mybookings?t=${new Date().getTime()}`);
            // Sort by most recent
            const sortedBookings = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setBookings(sortedBookings);
            setError(null);
        } catch (error) {
            console.error('Error fetching bookings:', error);
            setError(error.response?.data?.message || 'Failed to fetch bookings. Please try logging in again.');
        } finally {
            setLoading(false);
        }
    };

    const confirmCancelBooking = async () => {
        if (!bookingToCancel) return;

        try {
            const { data } = await api.put(`/bookings/${bookingToCancel._id}/status`, { status: 'Cancelled' });

            // Update local booking state
            setBookings(prev => prev.map(b => b._id === bookingToCancel._id ? { ...b, status: 'Cancelled' } : b));

            // Update user wallet
            if (user && updateUser) {
                updateUser({ ...user, walletBalance: (user.walletBalance || 0) + bookingToCancel.price });
            }
            setShowCancelModal(false);
        } catch (error) {
            console.error('Error cancelling booking:', error);
            alert("Failed to cancel booking.");
        }
    };

    const initiateCancel = (bookingId, price) => {
        setBookingToCancel({ _id: bookingId, price });
        setShowCancelModal(true);
    };

    const handlePrintInvoice = (booking) => {
        const printWindow = window.open('', '', 'width=800,height=600');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Invoice - ${booking._id}</title>
                    <style>
                        body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; }
                        .header { border-bottom: 2px solid #eee; padding-bottom: 20px; margin-bottom: 30px; }
                        .logo { font-size: 24px; font-weight: bold; color: #000; }
                        .title { font-size: 30px; margin: 20px 0; font-weight: 300; }
                        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 40px; }
                        .label { font-size: 12px; text-transform: uppercase; color: #888; margin-bottom: 5px; }
                        .value { font-size: 16px; font-weight: 500; }
                        .total { background: #f9f9f9; padding: 20px; border-radius: 8px; text-align: right; }
                        .total-label { font-size: 14px; color: #666; }
                        .total-amount { font-size: 32px; font-weight: bold; color: #000; margin-top: 5px; }
                        .footer { margin-top: 50px; font-size: 12px; color: #aaa; text-align: center; border-top: 1px solid #eee; padding-top: 20px; }
                        .status { display: inline-block; padding: 5px 10px; border-radius: 4px; font-size: 12px; font-weight: bold; }
                        .status.confirmed { background: #e6fffa; color: #047857; }
                        .status.cancelled { background: #fee2e2; color: #b91c1c; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="logo">LUXE STAYS</div>
                    </div>
                    
                    <h1 class="title">INVOICE</h1>
                    
                    <div class="grid">
                        <div>
                            <div class="label">Billed To</div>
                            <div class="value">${user?.name || 'Guest'}</div>
                            <div class="value">${user?.email || ''}</div>
                        </div>
                        <div style="text-align: right;">
                            <div class="label">Booking ID</div>
                            <div class="value">#${booking._id.slice(-8).toUpperCase()}</div>
                            <div class="label" style="margin-top: 10px;">Date</div>
                            <div class="value">${new Date().toLocaleDateString()}</div>
                        </div>
                    </div>

                    <div class="grid">
                        <div>
                            <div class="label">Property</div>
                            <div class="value">${booking.room?.name}</div>
                            <div class="value" style="font-size: 14px; color: #666;">${booking.room?.type}</div>
                        </div>
                        <div>
                             <div class="label">Stay Duration</div>
                             <div class="value">${new Date(booking.checkInDate).toLocaleDateString()} — ${new Date(booking.checkOutDate).toLocaleDateString()}</div>
                        </div>
                    </div>

                    <div class="total">
                        <div class="total-label">Total Amount Paid</div>
                        <div class="total-amount">$${booking.totalPrice?.toLocaleString()}</div>
                        <div style="margin-top: 10px;">
                            <span class="status ${booking.status.toLowerCase()}">${booking.status.toUpperCase()}</span>
                        </div>
                    </div>

                    <div class="footer">
                        Thank you for choosing Luxe Stays. We hope to see you again soon.<br>
                        This is a computer-generated invoice.
                    </div>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-dark-bg">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4">
                <div className="bg-red-500/10 border border-red-500 rounded-2xl p-8 max-w-md text-center">
                    <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2 text-red-400">Connection Error</h2>
                    <p className="text-gray-300 mb-6">{error}</p>
                    <Link to="/login" className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors inline-block">
                        Login Again
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground p-4 sm:p-8" style={{ paddingTop: '160px' }}>
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-12 relative">
                    <div className="absolute top-0 left-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                    <motion.h1
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="text-4xl md:text-5xl font-bold relative z-10"
                    >
                        My Bookings
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="text-gray-400 mt-2 relative z-10"
                    >
                        Manage your stays and view your history.
                    </motion.p>
                </div>

                {bookings.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center py-20 bg-card/30 rounded-3xl border border-white/5"
                    >
                        <BedDouble className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold mb-2">No bookings yet</h2>
                        <p className="text-gray-400 mb-8">It looks like you haven't booked any rooms yet.</p>
                        <Link to="/rooms" className="px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-colors">
                            Explore Rooms
                        </Link>
                    </motion.div>
                ) : (
                    <div className="space-y-6">
                        {bookings.map((booking, index) => (
                            <motion.div
                                key={booking._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-card/50 backdrop-blur-md rounded-3xl overflow-hidden border border-white/10 group hover:border-white/20 transition-all"
                            >
                                <div className="flex flex-col md:flex-row">
                                    {/* Image Section */}
                                    <div className="md:w-1/3 lg:w-1/4 relative h-48 md:h-auto overflow-hidden">
                                        <img
                                            src={booking.room?.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000'}
                                            alt={booking.room?.name || 'Room'}
                                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent md:bg-gradient-to-r" />
                                        <div className="absolute bottom-4 left-4 text-white">
                                            <span className="text-xs font-bold uppercase tracking-wider bg-black/50 backdrop-blur-sm px-2 py-1 rounded-md border border-white/10">
                                                {booking.room?.type || 'Standard'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Details Section */}
                                    <div className="flex-1 p-6 md:p-8 flex flex-col justify-between">
                                        <div>
                                            <div className="flex flex-col sm:flex-row justify-between items-start mb-4 gap-2 sm:gap-0">
                                                <div>
                                                    <h3 className="text-2xl font-bold text-white mb-1">{booking.room?.name || 'Unknown Room'}</h3>
                                                    <p className="text-gray-400 text-sm flex items-center">
                                                        <MapPin className="w-4 h-4 mr-1 text-gray-500" />
                                                        Booking ID: <span className="font-mono ml-1 text-gray-300">#{booking._id.slice(-8)}</span>
                                                    </p>
                                                </div>
                                                <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center ${booking.status === 'Confirmed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                                                    booking.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                                                        'bg-red-500/10 text-red-400 border border-red-500/20'
                                                    }`}>
                                                    {booking.status === 'Confirmed' && <CheckCircle className="w-3 h-3 mr-1.5" />}
                                                    {booking.status === 'Pending' && <Clock className="w-3 h-3 mr-1.5" />}
                                                    {booking.status === 'Cancelled' && <XCircle className="w-3 h-3 mr-1.5" />}
                                                    {booking.status}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                                    <span className="text-xs text-gray-500 block mb-1">Check-In</span>
                                                    <span className="font-medium text-white flex items-center">
                                                        <Calendar className="w-4 h-4 mr-2 text-primary" />
                                                        {new Date(booking.checkInDate).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                                    <span className="text-xs text-gray-500 block mb-1">Check-Out</span>
                                                    <span className="font-medium text-white flex items-center">
                                                        <Calendar className="w-4 h-4 mr-2 text-primary" />
                                                        {new Date(booking.checkOutDate).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                                    <span className="text-xs text-gray-500 block mb-1">Total Price</span>
                                                    <span className="font-medium text-white flex items-center">
                                                        <CreditCard className="w-4 h-4 mr-2 text-primary" />
                                                        ${booking.totalPrice?.toLocaleString()}
                                                    </span>
                                                </div>
                                                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                                    <span className="text-xs text-gray-500 block mb-1">Duration</span>
                                                    <span className="font-medium text-white flex items-center">
                                                        <Clock className="w-4 h-4 mr-2 text-primary" />
                                                        {Math.ceil(Math.abs(new Date(booking.checkOutDate) - new Date(booking.checkInDate)) / (1000 * 60 * 60 * 24))} Nights
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row justify-end items-center pt-6 border-t border-white/10 gap-3">
                                            {/* Action Buttons */}
                                            {booking.status !== 'Cancelled' && (
                                                <button
                                                    onClick={() => initiateCancel(booking._id, booking.totalPrice)}
                                                    className="w-full sm:w-auto px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-colors text-sm font-bold flex items-center justify-center"
                                                >
                                                    <XCircle className="w-4 h-4 mr-2" /> Cancel Booking
                                                </button>
                                            )}

                                            <button
                                                onClick={() => handlePrintInvoice(booking)}
                                                className="w-full sm:w-auto px-4 py-2 bg-gray-700/50 text-white border border-gray-600 rounded-lg hover:bg-gray-700 transition-colors text-sm font-bold flex items-center justify-center"
                                            >
                                                <FileText className="w-4 h-4 mr-2" /> Invoice
                                            </button>

                                            <Link to={`/rooms/${booking.room?._id}`} className="w-full sm:w-auto px-6 py-2 bg-white text-black font-bold rounded-lg shadow-lg hover:bg-gray-200 transition-all flex items-center justify-center">
                                                View Room <ArrowRight className="w-4 h-4 ml-1" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            <ConfirmationModal
                isOpen={showCancelModal}
                onClose={() => setShowCancelModal(false)}
                onConfirm={confirmCancelBooking}
                title="Cancel Booking"
                message="Are you sure you want to cancel this booking? This action is irreversible and the amount will be refunded to your wallet."
                confirmText="Yes, Cancel Booking"
                cancelText="No, Keep it"
                type="danger"
                icon={AlertCircle}
            />
        </div>
    );
};

export default MyBookings;
