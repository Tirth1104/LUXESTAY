import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, RotateCcw } from 'lucide-react';
import api from '../api/axios';

const UserHistoryModal = ({ isOpen, onClose, user }) => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && user) {
            fetchUserBookings();
        }
    }, [isOpen, user]);

    const fetchUserBookings = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/bookings/user/${user._id}`);
            // Sort by most recent
            setBookings(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        } catch (error) {
            console.error('Error fetching user history:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="relative bg-card border border-border rounded-2xl p-6 shadow-2xl max-w-4xl w-full max-h-[80vh] flex flex-col"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <RotateCcw className="text-primary" /> Booking History
                                </h3>
                                <p className="text-sm text-gray-400">History for {user?.name}</p>
                            </div>
                            <button onClick={onClose} className="text-gray-400 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="overflow-y-auto flex-1 pr-2">
                            {loading ? (
                                <div className="text-center py-10 text-gray-400">Loading history...</div>
                            ) : bookings.length === 0 ? (
                                <div className="text-center py-10 text-gray-400">No bookings found for this user.</div>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-white/5 text-gray-400 uppercase text-xs sticky top-0 backdrop-blur-md">
                                        <tr>
                                            <th className="p-4 rounded-tl-lg">Room</th>
                                            <th className="p-4">Check-In</th>
                                            <th className="p-4">Check-Out</th>
                                            <th className="p-4">Duration</th>
                                            <th className="p-4">Amount</th>
                                            <th className="p-4 rounded-tr-lg">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {bookings.map((booking) => {
                                            const start = new Date(booking.checkInDate);
                                            const end = new Date(booking.checkOutDate);
                                            const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

                                            return (
                                                <tr key={booking._id} className="hover:bg-white/5 transition-colors text-sm">
                                                    <td className="p-4 font-medium">{booking.room?.name || 'Unknown Room'}</td>
                                                    <td className="p-4 text-gray-400">{start.toLocaleDateString()}</td>
                                                    <td className="p-4 text-gray-400">{end.toLocaleDateString()}</td>
                                                    <td className="p-4 text-gray-400">{nights} nights</td>
                                                    <td className="p-4 font-mono font-bold">${booking.totalPrice?.toLocaleString()}</td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${booking.status === 'Confirmed' ? 'bg-green-500/10 text-green-400' :
                                                                booking.status === 'Cancelled' ? 'bg-red-500/10 text-red-400' :
                                                                    'bg-yellow-500/10 text-yellow-400'
                                                            }`}>
                                                            {booking.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default UserHistoryModal;
