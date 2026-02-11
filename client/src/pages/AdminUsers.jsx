import { useState, useEffect } from 'react';
import api from '../api/axios';
import ConfirmationModal from '../components/ConfirmationModal';
import AdminWalletModal from '../components/AdminWalletModal';
import UserHistoryModal from '../components/UserHistoryModal';
import { Trash2, Shield, ShieldOff, User, Ban, CheckCircle, Wallet, History } from 'lucide-react';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const { data } = await api.get('/users');
            setUsers(data);
        } catch (error) {
            console.error('Error fetching users:', error);
            setError('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [walletModalOpen, setWalletModalOpen] = useState(false);
    const [historyModalOpen, setHistoryModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const handleDeleteClick = (id) => {
        setUserToDelete(id);
        setDeleteModalOpen(true);
    };

    const handleWalletClick = (user) => {
        setSelectedUser(user);
        setWalletModalOpen(true);
    };

    const handleHistoryClick = (user) => {
        setSelectedUser(user);
        setHistoryModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!userToDelete) return;

        try {
            await api.delete(`/users/${userToDelete}`);
            setUsers(users.filter(user => user._id !== userToDelete));
            setDeleteModalOpen(false);
            setUserToDelete(null);
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('Failed to delete user');
        }
    };

    // Placeholder for Block functionality (requires backend update)
    const handleBlock = async (id, currentStatus) => {
        // Implementation pending backend support
        alert("Blocking functionality coming in next backend update.");
    };

    if (loading) return <div className="p-8 text-center text-foreground">Loading users...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    return (
        <div className="min-h-screen bg-background text-foreground p-4 sm:p-8" style={{ paddingTop: '100px' }}>
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-foreground">Manage Users</h1>
                </div>

                {error && <div className="bg-red-500/20 text-red-400 p-4 rounded-xl mb-6">{error}</div>}

                <div className="bg-card rounded-2xl border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 text-gray-400 uppercase text-sm">
                                <tr>
                                    <th className="p-6">User</th>
                                    <th className="p-6">Email</th>
                                    <th className="p-6">Role</th>
                                    <th className="p-6">Wallet</th>
                                    <th className="p-6">Status</th>
                                    <th className="p-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {users.map(user => (
                                    <tr key={user._id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-6 font-medium flex items-center gap-3">
                                            <div className="bg-primary/20 p-2 rounded-full">
                                                <User className="w-4 h-4 text-primary" />
                                            </div>
                                            {user.name}
                                        </td>
                                        <td className="p-6 text-gray-400">{user.email}</td>
                                        <td className="p-6">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${user.role === 'admin' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                                }`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="p-6 font-mono text-green-400">
                                            ${user.walletBalance?.toLocaleString() || 0}
                                        </td>
                                        <td className="p-6">
                                            <span className="flex items-center text-green-400 text-sm">
                                                <CheckCircle className="w-4 h-4 mr-1.5" /> Active
                                            </span>
                                        </td>
                                        <td className="p-6 text-right space-x-2">
                                            <button
                                                onClick={() => handleHistoryClick(user)}
                                                className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-colors"
                                                title="View History"
                                            >
                                                <History className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleWalletClick(user)}
                                                className="p-2 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500/20 transition-colors"
                                                title="Manage Wallet"
                                            >
                                                <Wallet className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteClick(user._id)}
                                                className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
                                                title="Delete User"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete User"
                message="Are you sure you want to delete this user? This action cannot be undone."
                confirmText="Delete User"
                cancelText="Cancel"
                icon={Trash2}
                type="danger"
            />

            {/* Wallet Modal */}
            <AdminWalletModal
                isOpen={walletModalOpen}
                onClose={() => setWalletModalOpen(false)}
                user={selectedUser}
                onUpdate={fetchUsers}
            />

            {/* History Modal */}
            <UserHistoryModal
                isOpen={historyModalOpen}
                onClose={() => setHistoryModalOpen(false)}
                user={selectedUser}
            />
        </div>

    );
};

export default AdminUsers;
