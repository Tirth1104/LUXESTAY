import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { ArrowLeft, AlertCircle, MapPin, DollarSign, Image as ImageIcon, Plus } from 'lucide-react';

const PRESET_LOCATIONS = [
    'Paris, France', 'Maldives', 'Tokyo, Japan', 'New York, USA',
    'Dubai, UAE', 'Bangkok, Thailand', 'London, UK', 'Sydney, Australia',
    'Santorini, Greece', 'Bali, Indonesia'
];

const PRESET_IMAGES = [
    { url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=1000&auto=format&fit=crop', label: 'Classic Luxury' },
    { url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1000&auto=format&fit=crop', label: 'Resort' },
    { url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=1000&auto=format&fit=crop', label: 'Modern Suite' },
    { url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1000&auto=format&fit=crop', label: 'Pool View' },
    { url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?q=80&w=1000&auto=format&fit=crop', label: 'Cozy Bedroom' },
    { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1000&auto=format&fit=crop', label: 'Minimalist' },
    { url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=1000&auto=format&fit=crop', label: 'Urban Loft' },
];



const RoomForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [formData, setFormData] = useState({
        name: '',
        type: 'Single',
        price: '',
        description: '',
        images: [],
    });
    const [loading, setLoading] = useState(false); // Added loading state
    const [error, setError] = useState(null); // Added error state

    useEffect(() => {
        if (isEdit) {
            const fetchRoom = async () => {
                try {
                    const { data } = await api.get(`/rooms/${id}`);
                    setFormData({
                        name: data.name,
                        type: data.type,
                        price: data.price,
                        description: data.description,
                        images: data.images || [],
                        location: data.location || '', // Set location from fetched data
                        image: data.images && data.images.length > 0 ? data.images[0] : '', // Set single image URL
                    });
                } catch (error) {
                    console.error('Error fetching room:', error);
                    setError('Failed to load room details.');
                }
            };
            fetchRoom();
        }
    }, [id, isEdit]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const roomData = {
                ...formData,
                images: formData.image ? [formData.image] : [], // Convert single image URL back to array
            };

            if (isEdit) {
                await api.put(`/rooms/${id}`, roomData);
            } else {
                await api.post('/rooms', roomData);
            }
            navigate('/admin/rooms');
        } catch (error) {
            console.error('Error saving room:', error);
            setError('Failed to save room. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground p-4 sm:p-8" style={{ paddingTop: '100px' }}>
            <div className="max-w-3xl mx-auto">
                <button
                    onClick={() => navigate('/admin/rooms')}
                    className="flex items-center text-gray-400 hover:text-primary mb-6 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Rooms
                </button>

                <h1 className="text-3xl font-bold mb-8">
                    {isEdit ? 'Edit Room Details' : 'Add New Room'}
                </h1>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl mb-6 flex items-center">
                        <AlertCircle className="w-5 h-5 mr-2" />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="bg-card rounded-2xl p-8 border border-border shadow-xl space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-400">Room Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full bg-background/50 border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all placeholder-gray-600"
                                    placeholder="e.g. Presidential Suite"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-400">Location</label>

                                {/* Location Slider */}
                                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-2 px-2 snap-x">
                                    {PRESET_LOCATIONS.map(loc => (
                                        <button
                                            key={loc}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, location: loc })}
                                            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap snap-start ${formData.location === loc
                                                ? 'bg-primary text-white shadow-lg shadow-primary/25'
                                                : 'bg-secondary/50 text-gray-400 hover:bg-secondary hover:text-white'
                                                }`}
                                        >
                                            <MapPin className="w-3 h-3 inline mr-1" />
                                            {loc}
                                        </button>
                                    ))}
                                </div>


                                <div className="relative">
                                    <MapPin className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                                    <input
                                        type="text"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        className="w-full bg-background/50 border border-border rounded-xl pl-12 pr-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all placeholder-gray-600"
                                        placeholder="e.g. Paris, France"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-400">Type</label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                    className="w-full bg-background/50 border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all cursor-pointer appearance-none"
                                >
                                    <option value="Single">Single Room</option>
                                    <option value="Double">Double Room</option>
                                    <option value="Suite">Luxury Suite</option>
                                    <option value="Villa">Private Villa</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-400">Price per Night</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleChange}
                                        className="w-full bg-background/50 border border-border rounded-xl pl-12 pr-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all placeholder-gray-600"
                                        placeholder="0.00"
                                        min="0"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="4"
                                className="w-full bg-background/50 border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all placeholder-gray-600 resize-none"
                                placeholder="Describe the room features and ambiance..."
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Image URL</label>

                            {/* Image Slider */}
                            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x">
                                {PRESET_IMAGES.map((img, index) => (
                                    <div
                                        key={index}
                                        onClick={() => setFormData({ ...formData, image: img.url })}
                                        className={`relative flex-shrink-0 cursor-pointer group snap-start`}
                                    >
                                        <div className={`w-40 h-24 rounded-xl overflow-hidden border-2 transition-all ${formData.image === img.url
                                            ? 'border-primary ring-2 ring-primary/20 scale-105'
                                            : 'border-transparent opacity-70 group-hover:opacity-100 group-hover:border-border'
                                            }`}>
                                            <img
                                                src={img.url}
                                                alt={img.label}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <span className="text-xs text-center block mt-1 text-gray-400 group-hover:text-white transition-colors">{img.label}</span>
                                    </div>
                                ))}
                            </div>


                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <ImageIcon className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                                    <input
                                        type="url"
                                        name="image"
                                        value={formData.image}
                                        onChange={handleChange}
                                        className="w-full bg-background/50 border border-border rounded-xl pl-12 pr-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all placeholder-gray-600"
                                        placeholder="https://example.com/image.jpg"
                                        required
                                    />
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 ml-1">Provide a high-quality image URL for the room.</p>
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-4">
                        <button
                            type="button"
                            onClick={() => navigate('/admin/rooms')}
                            className="px-6 py-2 rounded-xl text-gray-400 hover:text-foreground hover:bg-card/50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary-hover transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div>
                                    {isEdit ? 'Updating...' : 'Creating...'}
                                </>
                            ) : (
                                <>
                                    <Plus className="w-5 h-5 mr-2" />
                                    {isEdit ? 'Update Room' : 'Create Room'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RoomForm;
