import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wallet, Plus, Minus, Check } from 'lucide-react';
import api from '../api/axios';

const AdminWalletModal = ({ isOpen, onClose, user, onUpdate }) => {
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('credit'); // credit or debit
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!amount || amount <= 0) return;

        setLoading(true);
        setError(null);

        try {
            await api.put(`/users/${user._id}/wallet`, {
                amount: Number(amount),
                type
            });
            onUpdate(); // Refresh user list
            onClose();
            setAmount('');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Transaction failed');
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
                        className="relative bg-card border border-border rounded-2xl p-6 shadow-2xl max-w-md w-full overflow-hidden"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold flex items-center gap-2">
                                <Wallet className="text-primary" /> Manage Wallet
                            </h3>
                            <button onClick={onClose} className="text-gray-400 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="mb-6 p-4 bg-white/5 rounded-xl border border-white/5 flex justify-between items-center">
                            <div>
                                <p className="text-sm text-gray-400">User</p>
                                <p className="font-medium">{user?.name}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-400">Current Balance</p>
                                <p className="font-bold text-xl text-green-400">${user?.walletBalance?.toLocaleString() || 0}</p>
                            </div>
                        </div>

                        {error && (
                            <div className="mb-4 p-3 bg-red-500/20 text-red-300 rounded-lg text-sm border border-red-500/30">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setType('credit')}
                                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${type === 'credit'
                                            ? 'bg-green-500/20 border-green-500 text-green-400'
                                            : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-400'
                                        }`}
                                >
                                    <Plus size={20} />
                                    <span className="font-medium">Add Funds</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setType('debit')}
                                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${type === 'debit'
                                            ? 'bg-red-500/20 border-red-500 text-red-400'
                                            : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-400'
                                        }`}
                                >
                                    <Minus size={20} />
                                    <span className="font-medium">Deduct Funds</span>
                                </button>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Amount</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        placeholder="0.00"
                                        min="1"
                                        className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-8 pr-4 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold shadow-lg shadow-primary/20 transition-all flex justify-center items-center gap-2"
                            >
                                {loading ? 'Processing...' : (
                                    <>
                                        <Check size={18} /> Confirm Transaction
                                    </>
                                )}
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

export default AdminWalletModal;
