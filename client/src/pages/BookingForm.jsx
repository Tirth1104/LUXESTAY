import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Calendar, CreditCard } from 'lucide-react';
import CustomCalendar from '../components/CustomCalendar';

const BookingForm = () => {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const { user, updateUser } = useAuth();
    const [room, setRoom] = useState(null);
    const [checkInDate, setCheckInDate] = useState('');
    const [checkOutDate, setCheckOutDate] = useState('');
    const [totalPrice, setTotalPrice] = useState(0);
    const [success, setSuccess] = useState(false);
    const [unavailableDates, setUnavailableDates] = useState([]);

    useEffect(() => {
        const fetchRoom = async () => {
            // ... existing fetch room logic
            // I'll rewrite the whole useEffect to be safe
        };
        // fetchRoom(); // removed to merge with below
    }, [roomId]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [roomRes, unavailableRes] = await Promise.all([
                    api.get(`/rooms/${roomId}`),
                    api.get(`/bookings/room/${roomId}/unavailable`)
                ]);

                setRoom(roomRes.data);
                setUnavailableDates(unavailableRes.data);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchData();
    }, [roomId]);

    useEffect(() => {
        if (room && checkInDate && checkOutDate) {
            const start = new Date(checkInDate);
            const end = new Date(checkOutDate);
            const diffTime = Math.abs(end - start);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays > 0) {
                setTotalPrice(diffDays * room.price);
            } else {
                setTotalPrice(0);
            }
        }
    }, [checkInDate, checkOutDate, room]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        console.log('--- Debug Booking Submission ---');
        console.log('Room ID:', roomId);
        console.log('Dates:', checkInDate, 'to', checkOutDate);
        console.log('Price:', totalPrice);

        if (!roomId || !checkInDate || !checkOutDate) {
            alert("Error: Missing booking details. Please refresh and try again.");
            return;
        }

        try {
            await api.post('/bookings', {
                room: roomId,
                checkInDate,
                checkOutDate,
                totalPrice,
            });

            // Deduct from local wallet
            if (user && updateUser) {
                updateUser({ ...user, walletBalance: user.walletBalance - totalPrice });
            }

            setSuccess(true);
            setTimeout(() => {
                navigate('/my-bookings');
            }, 2000);
        } catch (error) {
            console.error('Error creating booking:', error);
            alert(error.response?.data?.message || 'Booking failed');
        }
    };

    if (!room) return (
        <div className="flex justify-center items-center h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="max-w-2xl mx-auto px-4 py-8 min-h-screen flex items-center justify-center">
            <AnimatePresence>
                {success ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-card p-8 rounded-2xl shadow-2xl border border-border text-center max-w-sm w-full mx-4"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.1 }}
                                className="rounded-full bg-green-500/20 p-4 w-20 h-20 mx-auto mb-6 flex items-center justify-center"
                            >
                                <CheckCircle className="h-10 w-10 text-green-500" />
                            </motion.div>
                            <h2 className="text-2xl font-bold text-white mb-2">Booking Confirmed!</h2>
                            <p className="text-gray-400">Your room has been successfully booked.</p>
                            <div className="mt-6 flex justify-center">
                                <div className="animate-pulse bg-primary/20 text-primary px-4 py-1 rounded-full text-sm">
                                    Redirecting...
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                ) : null}
            </AnimatePresence>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card rounded-2xl shadow-xl overflow-hidden border border-border w-full"
            >
                <div className="md:flex">
                    <div className="md:w-1/2 relative h-64 md:h-auto">
                        <img
                            src={room.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000'}
                            alt={room.name}
                            className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-6">
                            <div>
                                <h1 className="text-2xl font-bold text-white mb-1">{room.name}</h1>
                                <p className="text-gray-200 flex items-center text-sm">
                                    <span className="bg-primary/20 text-primary px-2 py-0.5 rounded text-xs font-medium">{room.type}</span>
                                    <span className="mx-2">•</span>
                                    <span className="text-white font-bold">${room.price}</span> / night
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="md:w-1/2 p-4">
                        <h2 className="text-lg font-bold text-foreground mb-2 flex items-center">
                            <Calendar className="mr-2 h-5 w-5 text-primary" />
                            Select Booking Dates
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-3">
                            <CustomCalendar
                                checkInDate={checkInDate}
                                checkOutDate={checkOutDate}
                                unavailableDates={unavailableDates}
                                onChange={(start, end) => {
                                    setCheckInDate(start);
                                    setCheckOutDate(end);
                                }}
                            />

                            <div className="bg-secondary/50 rounded-xl p-3 border border-border space-y-2">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-muted-foreground">Wallet</span>
                                    <span className={`font-bold ${user?.walletBalance >= totalPrice ? 'text-green-400' : 'text-red-400'}`}>
                                        ${user?.walletBalance?.toLocaleString()}
                                    </span>
                                </div>
                                <div className="h-px bg-border my-1"></div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-muted-foreground">Rate</span>
                                    <span className="text-foreground">${room.price}/night</span>
                                </div>
                                <div className="border-t border-border pt-2 flex justify-between items-center">
                                    <span className="text-sm font-bold text-foreground">Total</span>
                                    <span className="text-lg font-bold text-primary">${totalPrice}</span>
                                </div>
                                {user?.walletBalance < totalPrice && (
                                    <div className="text-red-400 text-[10px] text-center font-medium bg-red-500/10 py-1 rounded">
                                        Insufficient Funds
                                    </div>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={totalPrice <= 0 || user?.walletBalance < totalPrice}
                                className={`w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-lg text-sm font-bold text-white transition-all transform hover:scale-[1.02] active:scale-[0.98] ${totalPrice > 0 && user?.walletBalance >= totalPrice
                                    ? 'bg-gradient-to-r from-primary to-accent hover:shadow-primary/25'
                                    : 'bg-muted cursor-not-allowed opacity-50'
                                    }`}
                            >
                                <CreditCard className="mr-2 h-4 w-4" />
                                {totalPrice > 0 ? 'Pay Now' : 'Select Dates'}
                            </button>
                        </form>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default BookingForm;
