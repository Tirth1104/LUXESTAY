import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { BedDouble, Users, Star, MapPin, Wifi, Coffee, Tv, Car, CheckCircle, Maximize, Check } from 'lucide-react';
import ConfirmationModal from '../components/ConfirmationModal';

const RoomDetails = () => {
    const { id } = useParams();
    const { user, updateUser } = useAuth();
    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isInWishlist, setIsInWishlist] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);

    // Modal State
    const [modalConfig, setModalConfig] = useState({
        isOpen: false,
        title: '',
        message: '',
        type: 'success', // success, danger, info
        singleButton: true
    });

    useEffect(() => {
        const fetchRoom = async () => {
            try {
                const { data } = await api.get(`/rooms/${id}`);
                setRoom(data);
            } catch (error) {
                console.error('Error fetching room details:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchRoom();
    }, [id]);

    useEffect(() => {
        if (user && user.wishlist && room) {
            setIsInWishlist(user.wishlist.includes(room._id));
        }
    }, [user, room]);

    const handleToggleWishlist = async () => {
        if (!user) {
            setModalConfig({
                isOpen: true,
                title: 'Login Required',
                message: 'Please login to add this room to your wishlist.',
                type: 'warning',
                singleButton: true
            });
            return;
        }
        try {
            const { data } = await api.put('/users/wishlist', { roomId: room._id });
            updateUser({ ...user, wishlist: data });
            setIsInWishlist(data.includes(room._id));
        } catch (error) {
            console.error('Error toggling wishlist:', error);
        }
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        setSubmittingReview(true);
        try {
            await api.post(`/rooms/${room._id}/reviews`, { rating: reviewRating, comment: reviewComment });
            // Refresh room data to show new review
            const { data } = await api.get(`/rooms/${room._id}`);
            setRoom(data);
            setReviewComment('');
            setRoom(data);
            setReviewComment('');
            setModalConfig({
                isOpen: true,
                title: 'Success!',
                message: 'Your review has been submitted successfully.',
                type: 'success',
                icon: Check,
                singleButton: true
            });
        } catch (error) {
            console.error('Error submitting review:', error);
            setModalConfig({
                isOpen: true,
                title: 'Error',
                message: 'Failed to submit review. Please try again.',
                type: 'danger',
                singleButton: true
            });
        } finally {
            setSubmittingReview(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!room) {
        return <div className="text-center text-foreground py-20">Room not found</div>;
    }

    return (
        <div className="min-h-screen bg-background pb-20">
            {/* Hero Section */}
            <div className="relative h-[60vh] w-full">
                <img
                    src={room.image || "https://images.unsplash.com/photo-1578683010236-d716f9a3f461"}
                    alt={room.name}
                    className="w-full h-full object-cover shadow-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
                <div className="absolute bottom-0 left-0 p-8 w-full max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex justify-between items-end"
                    >
                        <div>
                            <div className="flex items-center gap-2 text-primary mb-2 font-semibold tracking-wide uppercase text-sm">
                                <MapPin size={16} />
                                {room.location}
                            </div>
                            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4 drop-shadow-lg">{room.name}</h1>
                            <div className="flex items-center gap-6 text-muted-foreground text-sm md:text-base">
                                <span className="flex items-center gap-2"><Maximize size={18} /> {room.size || "450 sq ft"}</span>
                                <span className="flex items-center gap-2"><Users size={18} /> {room.capacity} Guests</span>
                                <span className="flex items-center gap-2"><Star size={18} className="text-secondary" /> {room.rating?.toFixed(1) || 4.8} ({room.reviews || 0} reviews)</span>
                            </div>
                        </div>
                        <button
                            onClick={handleToggleWishlist}
                            className={`p-4 rounded-full backdrop-blur-md border transition-all ${isInWishlist ? 'bg-destructive/20 border-destructive/50 text-destructive' : 'bg-background/20 border-white/20 text-white hover:bg-white/20'}`}
                        >
                            <span className="sr-only">Toggle Wishlist</span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill={isInWishlist ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-heart"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5 4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
                        </button>
                    </motion.div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Left Column: Details & Amenities */}
                <div className="lg:col-span-2 space-y-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="bg-card rounded-2xl p-8 border border-border shadow-xl"
                    >
                        <h2 className="text-2xl font-bold text-foreground mb-4">About this room</h2>
                        <p className="text-muted-foreground leading-relaxed mb-8">
                            {room.description}
                        </p>

                        <h3 className="text-xl font-semibold text-foreground mb-4">Amenities</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {/* Assuming room.amenities is an array of strings or using default popular ones */}
                            {(room.amenities && room.amenities.length > 0 ? room.amenities : ['WiFi', 'Pool', 'Spa', 'Gym']).map((feature) => (
                                <div key={feature} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 border border-border text-muted-foreground hover:text-primary hover:border-primary/30 transition-all">
                                    <div className="w-2 h-2 rounded-full bg-secondary"></div>
                                    {feature}
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Reviews Section */}
                    <div className="bg-card rounded-2xl p-8 border border-border shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-foreground">Guest Reviews</h2>
                            <div className="flex items-center gap-2">
                                <span className="text-3xl font-bold text-primary">{room.rating?.toFixed(1) || 'No Ratings'}</span>
                                <div className="flex flex-col">
                                    <div className="flex text-secondary text-sm">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={14} fill={i < Math.round(room.rating || 0) ? "currentColor" : "none"} className={i < Math.round(room.rating || 0) ? "text-secondary" : "text-muted-foreground"} />
                                        ))}
                                    </div>
                                    <span className="text-xs text-muted-foreground">{room.reviews || 0} verified reviews</span>
                                </div>
                            </div>
                        </div>

                        {user && (
                            <form onSubmit={handleSubmitReview} className="mb-8 bg-background/50 p-4 rounded-xl border border-border">
                                <h3 className="font-semibold mb-3">Leave a Review</h3>
                                <div className="flex items-center gap-2 mb-3">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setReviewRating(star)}
                                            className="focus:outline-none transition-transform hover:scale-110"
                                        >
                                            <Star size={20} fill={star <= reviewRating ? "currentColor" : "none"} className={star <= reviewRating ? "text-secondary" : "text-muted-foreground"} />
                                        </button>
                                    ))}
                                </div>
                                <textarea
                                    value={reviewComment}
                                    onChange={(e) => setReviewComment(e.target.value)}
                                    placeholder="Share your experience..."
                                    className="w-full bg-card border border-border rounded-lg p-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none min-h-[80px]"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={submittingReview}
                                    className="mt-2 px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50"
                                >
                                    {submittingReview ? 'Submitting...' : 'Post Review'}
                                </button>
                            </form>
                        )}

                        <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                            {room.reviewsList && room.reviewsList.length > 0 ? (
                                [...room.reviewsList].reverse().map((review, i) => (
                                    <div key={i} className="pb-6 border-b border-border last:border-0 last:pb-0">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-white text-sm">
                                                    {review.name ? review.name[0] : 'G'}
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-foreground text-sm">{review.name || 'Guest'}</h3>
                                                    <div className="flex text-secondary text-xs">
                                                        {[...Array(5)].map((_, i) => <Star key={i} size={10} fill={i < review.rating ? "currentColor" : "none"} className={i < review.rating ? "text-secondary" : "text-muted-foreground"} />)}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-muted-foreground text-xs">{new Date(review.date).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-muted-foreground text-sm ml-13">{review.comment}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-muted-foreground py-4">No reviews yet. Be the first to share your experience!</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Booking Form */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24">
                        <div className="bg-card rounded-2xl p-6 border border-border shadow-xl w-full">
                            <div className="flex justify-between items-end mb-6">
                                <div>
                                    <span className="text-3xl font-bold text-foreground">${room.price}</span>
                                    <span className="text-muted-foreground"> / night</span>
                                </div>
                                <div className="flex items-center text-green-400 text-sm bg-green-500/10 px-2 py-1 rounded">
                                    <CheckCircle className="w-4 h-4 mr-1" /> Available
                                </div>
                            </div>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between text-sm text-muted-foreground">
                                    <span>Check-in</span>
                                    <span className="text-foreground">3:00 PM</span>
                                </div>
                                <div className="flex justify-between text-sm text-muted-foreground">
                                    <span>Check-out</span>
                                    <span className="text-foreground">11:00 AM</span>
                                </div>
                            </div>

                            <Link
                                to={`/bookings/${room._id}`}
                                className="block w-full text-center bg-gradient-to-r from-primary to-accent hover:from-primary-hover hover:to-accent text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/25 transition-all transform hover:scale-[1.02]"
                            >
                                Book Now
                            </Link>

                            <p className="text-center text-muted-foreground text-xs mt-4">
                                You won't be charged yet.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            <ConfirmationModal
                isOpen={modalConfig.isOpen}
                onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
                onConfirm={() => setModalConfig({ ...modalConfig, isOpen: false })}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
                singleButton={modalConfig.singleButton}
                confirmText="OK"
                icon={modalConfig.icon || CheckCircle}
            />
        </div>
    );
};

export default RoomDetails;
