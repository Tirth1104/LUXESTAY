import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ConfirmationModal from '../components/ConfirmationModal';
import { Edit, Trash, Plus, Star } from 'lucide-react';

const AdminRooms = () => {
    const navigate = useNavigate(); // Initialize hook
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRooms();
    }, []);

    const fetchRooms = async () => {
        try {
            const { data } = await api.get('/rooms');
            setRooms(data);
        } catch (error) {
            console.error('Error fetching rooms:', error);
        } finally {
            setLoading(false);
        }
    };

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [roomToDelete, setRoomToDelete] = useState(null);

    const handleDeleteClick = (id) => {
        setRoomToDelete(id);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!roomToDelete) return;

        try {
            await api.delete(`/rooms/${roomToDelete}`);
            setRooms(rooms.filter((room) => room._id !== roomToDelete));
            setDeleteModalOpen(false);
            setRoomToDelete(null);
        } catch (error) {
            console.error('Error deleting room:', error);
            alert('Failed to delete room');
        }
    };

    if (loading) {
        return <div className="text-center py-10">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-background text-foreground p-4 sm:p-8" style={{ paddingTop: '100px' }}>
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-foreground">Manage Rooms</h1>
                    <button
                        onClick={() => navigate('/admin/rooms/new')}
                        className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                    >
                        <Plus size={20} />
                        Add Room
                    </button>
                </div>

                <div className="bg-card rounded-2xl border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 text-gray-400 uppercase text-sm font-medium">
                                <tr>
                                    <th className="p-6">Name</th>
                                    <th className="p-6">Type</th>
                                    <th className="p-6">Rating</th> {/* New Column */}
                                    <th className="p-6">Price</th>
                                    <th className="p-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {rooms.map((room) => (
                                    <tr key={room._id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-6 font-medium text-white">{room.name}</td>
                                        <td className="p-6 text-gray-400">
                                            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-white/10 text-gray-300">
                                                {room.type}
                                            </span>
                                        </td>
                                        {/* Rating Cell */}
                                        <td className="p-6">
                                            <div className="flex items-center text-yellow-400 font-bold">
                                                <Star className="w-4 h-4 fill-current mr-1" />
                                                {room.rating || 'N/A'}
                                                <span className="text-gray-500 text-xs font-normal ml-2">
                                                    ({room.reviews || 0} reviews)
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-6 text-primary font-bold">${room.price}</td>
                                        <td className="p-6 text-right space-x-2">
                                            <Link
                                                to={`/admin/rooms/${room._id}/edit`}
                                                className="p-2 inline-flex items-center justify-center bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-colors"
                                                title="Edit Room"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </Link>
                                            <button
                                                onClick={() => handleDeleteClick(room._id)}
                                                className="p-2 inline-flex items-center justify-center bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
                                                title="Delete Room"
                                            >
                                                <Trash className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Delete Confirmation Modal */}
                <ConfirmationModal
                    isOpen={deleteModalOpen}
                    onClose={() => setDeleteModalOpen(false)}
                    onConfirm={confirmDelete}
                    title="Delete Room"
                    message="Are you sure you want to delete this room? This action cannot be undone."
                    confirmText="Delete"
                    cancelText="Cancel"
                    icon={Trash}
                    type="danger"
                />
            </div>
        </div>
    );
};

export default AdminRooms;
