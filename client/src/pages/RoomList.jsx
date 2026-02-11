import { useState, useEffect } from 'react';
import api from '../api/axios';
import RoomCard from '../components/RoomCard';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { Filter, X, Search } from 'lucide-react';

const RoomList = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const filterLocation = queryParams.get('location');

    // Filter States
    const [priceRange, setPriceRange] = useState([0, 1000]);
    const [selectedType, setSelectedType] = useState('All');
    const [guests, setGuests] = useState(1);
    const [selectedAmenities, setSelectedAmenities] = useState([]);
    const [showFilters, setShowFilters] = useState(false); // Mobile toggle

    const roomTypes = ['All', 'Single', 'Double', 'Suite', 'Deluxe', 'Penthouse'];
    const amenitiesList = ['WiFi', 'Pool', 'Gym', 'Spa', 'Bar', 'Parking', 'Ocean View', 'Breakfast', 'Kitchen', 'Cinema', 'Balcony', 'AC'];

    useEffect(() => {
        const fetchRooms = async () => {
            setLoading(true);
            try {
                // Build Query String
                const params = new URLSearchParams();
                if (filterLocation) params.append('location', filterLocation);
                if (priceRange[0] > 0) params.append('minPrice', priceRange[0]);
                if (priceRange[1] < 1000) params.append('maxPrice', priceRange[1]);
                if (selectedType !== 'All') params.append('type', selectedType);
                if (guests > 1) params.append('minGuests', guests);
                if (selectedAmenities.length > 0) params.append('amenities', selectedAmenities.join(','));

                const { data } = await api.get(`/rooms?${params.toString()}`);
                setRooms(data);
            } catch (error) {
                console.error('Error fetching rooms:', error);
            } finally {
                setLoading(false);
            }
        };

        // Debounce fetch
        const timeoutId = setTimeout(() => {
            fetchRooms();
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [filterLocation, priceRange, selectedType, guests, selectedAmenities]);

    const toggleAmenity = (amenity) => {
        setSelectedAmenities(prev =>
            prev.includes(amenity)
                ? prev.filter(a => a !== amenity)
                : [...prev, amenity]
        );
    };

    if (loading && rooms.length === 0) { // Only show full loader on initial load
        return (
            <div className="flex justify-center items-center h-screen bg-background">
                <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            {/* Header / Hero */}
            <div className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 bg-card overflow-hidden">
                <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 pointer-events-none">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-primary rounded-full blur-3xl filter" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary rounded-full blur-3xl filter" />
                </div>
                <div className="relative max-w-7xl mx-auto text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-5xl font-bold mb-4"
                    >
                        {filterLocation ? `${filterLocation} Collection` : 'Our Collection'}
                    </motion.h1>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col md:flex-row gap-8">

                    {/* Mobile Filter Toggle */}
                    <button
                        className="md:hidden flex items-center justify-center p-3 bg-secondary text-secondary-foreground rounded-lg mb-4"
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        <Filter className="w-5 h-5 mr-2" /> Filters
                    </button>

                    {/* Sidebar Filters */}
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className={`md:w-64 bg-card/50 backdrop-blur-sm p-6 rounded-2xl border border-border h-fit ${showFilters ? 'block' : 'hidden md:block'}`}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold flex items-center"><Filter className="w-5 h-5 mr-2 text-primary" /> Filters</h2>
                            {showFilters && <button onClick={() => setShowFilters(false)}><X className="w-5 h-5" /></button>}
                        </div>

                        {/* Price Filter */}
                        <div className="mb-6">
                            <h3 className="font-medium mb-3">Price Range</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                <span>${priceRange[0]}</span> - <span>${priceRange[1]}</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="1000"
                                value={priceRange[1]}
                                onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                                className="w-full accent-primary h-2 bg-secondary rounded-lg appearance-none cursor-pointer"
                            />
                        </div>

                        {/* Room Type */}
                        <div className="mb-6">
                            <h3 className="font-medium mb-3">Room Type</h3>
                            <div className="space-y-2">
                                {roomTypes.map(type => (
                                    <label key={type} className="flex items-center space-x-2 text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
                                        <input
                                            type="radio"
                                            name="roomType"
                                            checked={selectedType === type}
                                            onChange={() => setSelectedType(type)}
                                            className="form-radio text-primary rounded-full focus:ring-offset-0 focus:ring-primary border-muted bg-secondary"
                                        />
                                        <span>{type}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Guests */}
                        <div className="mb-6">
                            <h3 className="font-medium mb-3">Guests</h3>
                            <input
                                type="number"
                                min="1"
                                max="10"
                                value={guests}
                                onChange={(e) => setGuests(Number(e.target.value))}
                                className="w-full bg-secondary border border-border rounded-lg p-2 text-foreground focus:outline-none focus:border-primary"
                            />
                        </div>

                        {/* Amenities */}
                        <div>
                            <h3 className="font-medium mb-3">Amenities</h3>
                            <div className="space-y-2">
                                {amenitiesList.map(amenity => (
                                    <label key={amenity} className="flex items-center space-x-2 text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
                                        <input
                                            type="checkbox"
                                            checked={selectedAmenities.includes(amenity)}
                                            onChange={() => toggleAmenity(amenity)}
                                            className="form-checkbox rounded text-primary border-muted bg-secondary focus:ring-offset-0 focus:ring-primary"
                                        />
                                        <span>{amenity}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* Room Grid */}
                    <div className="flex-1">
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="bg-card rounded-3xl h-96 animate-pulse"></div>
                                ))}
                            </div>
                        ) : rooms.length === 0 ? (
                            <div className="text-center py-20 bg-card/30 rounded-3xl border border-white/5">
                                <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-muted-foreground">No rooms found.</h2>
                                <p className="text-muted-foreground/80 mt-2">Try adjusting your filters.</p>
                                <button
                                    onClick={() => {
                                        setPriceRange([0, 1000]);
                                        setSelectedType('All');
                                        setGuests(1);
                                        setSelectedAmenities([]);
                                    }}
                                    className="mt-6 text-primary hover:underline font-medium"
                                >
                                    Clear all filters
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                                {rooms.map((room, index) => (
                                    <RoomCard key={room._id} room={room} index={index} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoomList;
