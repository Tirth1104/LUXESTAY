import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Mail, Lock, LogIn, ArrowRight, Shield } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isAdminView, setIsAdminView] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const userData = await login(email, password);
            setSuccess(true);
            setTimeout(() => {
                if (userData.role === 'admin') {
                    navigate('/admin/dashboard');
                } else {
                    navigate('/my-bookings');
                }
            }, 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to login');
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background Image - Option 1: Using an image with overlay */}
            <div className="absolute inset-0 z-0">
                <img 
                    src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
                    alt="Luxury Hotel" 
                    className="w-full h-full object-cover opacity-20"
                />
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm"></div>
            </div>

            {/* Content */}
            <div className="max-w-md w-full relative z-10">
                <AnimatePresence mode="wait">
                    {success ? (
                        <motion.div
                            key="success"
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.5, opacity: 0 }}
                            className="bg-card/80 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-border flex flex-col items-center justify-center py-16"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                                className="rounded-full bg-green-500/20 p-6 mb-6"
                            >
                                <CheckCircle className="h-16 w-16 text-green-500" />
                            </motion.div>
                            <h2 className="text-3xl font-bold text-foreground mb-2">Welcome Back!</h2>
                            <p className="text-muted-foreground">Redirecting to your dashboard...</p>
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 1.5 }}
                                className="h-1 bg-green-500/30 rounded-full mt-8 w-full overflow-hidden"
                            >
                                <div className="h-full bg-green-500 w-full origin-left animate-progress"></div>
                            </motion.div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="login-form"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.5 }}
                            className="bg-dark-card/80 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-gray-700/50"
                        >
                            <div className="text-center mb-8">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                                    className={`mx-auto h-16 w-16 rounded-full flex items-center justify-center shadow-lg mb-4 ${isAdminView ? 'bg-purple-600' : 'bg-gradient-to-tr from-primary to-accent'}`}
                                >
                                    {isAdminView ? <Shield className="h-8 w-8 text-white" /> : <LogIn className="h-8 w-8 text-white ml-1" />}
                                </motion.div>
                                <h2 className="text-3xl font-extrabold text-white tracking-tight">
                                    {isAdminView ? 'Admin Portal' : 'Welcome Back'}
                                </h2>
                                <p className="mt-2 text-sm text-gray-400">
                                    {isAdminView ? 'Secure access for administrators' : 'Sign in to access your hotel dashboard'}
                                </p>
                            </div>

                            <form className="space-y-6" onSubmit={handleSubmit}>
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="text-red-400 text-sm text-center bg-red-500/10 p-3 rounded-lg border border-red-500/20"
                                    >
                                        {error}
                                    </motion.div>
                                )}

                                <div className="space-y-4">
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Mail className="h-5 w-5 text-gray-500 group-focus-within:text-primary transition-colors" />
                                        </div>
                                        <input
                                            type="email"
                                            required
                                            className="block w-full pl-10 pr-3 py-3 border border-gray-700 rounded-xl leading-5 bg-gray-900/50 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary focus:bg-gray-900 transition-all sm:text-sm"
                                            placeholder="Email address"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </div>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Lock className="h-5 w-5 text-gray-500 group-focus-within:text-primary transition-colors" />
                                        </div>
                                        <input
                                            type="password"
                                            required
                                            className="block w-full pl-10 pr-3 py-3 border border-gray-700 rounded-xl leading-5 bg-gray-900/50 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary focus:bg-gray-900 transition-all sm:text-sm"
                                            placeholder="Password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        disabled={isLoading}
                                        className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-gradient-to-r from-primary to-accent hover:from-primary-hover hover:to-accent-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary shadow-lg shadow-primary/25 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                                    >
                                        {isLoading ? (
                                            <span className="flex items-center">
                                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Signing in...
                                            </span>
                                        ) : (
                                            <span className="flex items-center">
                                                Sign In <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                            </span>
                                        )}
                                    </motion.button>
                                </div>

                                <div className="text-center mt-4">
                                    <p className="text-sm text-gray-400">
                                        Don't have an account?{' '}
                                        <Link to="/register" className="font-medium text-primary hover:text-accent transition-colors">
                                            Create one now
                                        </Link>
                                    </p>

                                    <div className="mt-6 pt-6 border-t border-white/10">
                                        <button
                                            type="button"
                                            onClick={() => setIsAdminView(!isAdminView)}
                                            className="text-xs text-gray-500 hover:text-white transition-colors flex items-center justify-center mx-auto"
                                        >
                                            {isAdminView ? (
                                                <>Not an admin? <span className="underline ml-1">User Login</span></>
                                            ) : (
                                                <>Are you an admin? <span className="underline ml-1">Admin Login</span></>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Login;
