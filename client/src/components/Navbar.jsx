import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ConfirmationModal from './ConfirmationModal';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, LogOut, ChevronDown, Sun, Moon, Calendar, Bell, Globe, User } from 'lucide-react'; // Added icons, Globe
import { useState, useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext'; // Import hook
import { useLanguage } from '../context/LanguageContext'; // Import LanguageContext
import api from '../api/axios';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme(); // Use theme
    const { setLanguage, t } = useLanguage(); // Use language context
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(null); // Changed to null for multi-dropdown support
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        if (user) {
            const fetchNotifications = async () => {
                try {
                    const { data } = await api.get('/notifications');
                    setNotifications(data);
                } catch (error) {
                    // console.error(error); 
                }
            };
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 60000); // Poll every minute
            return () => clearInterval(interval);
        }
    }, [user]);

    const markAllAsRead = async () => {
        // Optimistic update
        setNotifications(notifications.map(n => ({ ...n, read: true })));
        try {
            notifications.forEach(async (n) => {
                if (!n.read) await api.put(`/notifications/${n._id}/read`);
            });
        } catch (error) { console.error(error); }
    };

    const clearAllNotifications = async () => {
        setNotifications([]);
        try {
            await api.delete('/notifications/clear-all');
        } catch (error) { console.error(error); }
    };

    const [showLogoutModal, setShowLogoutModal] = useState(false);

    // Handle scroll effect
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        logout();
        navigate('/login');
        setShowLogoutModal(false);
    };

    const countries = ['France', 'Italy', 'Maldives', 'Japan', 'UAE', 'Thailand', 'India', 'Germany', 'Canada'];

    return (
        <>
            <nav className={`fixed w-full z-50 top-0 start-0 transition-all duration-300 ${scrolled ? 'bg-background/80 backdrop-blur-md border-b border-border py-2 shadow-sm' : 'bg-transparent py-4'}`}>
                <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
                    <Link to="/" className="flex items-center space-x-3 rtl:space-x-reverse">
                        <span className="self-center text-2xl font-bold whitespace-nowrap text-foreground tracking-widest uppercase">
                            Luxe<span className="text-secondary">Stay</span>
                        </span>
                    </Link>

                    <div className="flex md:order-2 space-x-3 md:space-x-4 rtl:space-x-reverse items-center">
                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full bg-card hover:bg-accent hover:text-accent-foreground transition-colors border border-border text-foreground"
                            title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                        </button>

                        {/* Notifications */}
                        {user && (
                            <div className="relative">
                                <button
                                    onClick={() => setDropdownOpen(dropdownOpen === 'notifications' ? null : 'notifications')}
                                    className="p-2 mr-2 text-gray-400 hover:text-primary transition-colors relative"
                                >
                                    <Bell size={20} />
                                    {notifications.some(n => !n.read) && (
                                        <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-destructive rounded-full border-2 border-background"></span>
                                    )}
                                </button>

                                <AnimatePresence>
                                    {dropdownOpen === 'notifications' && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
                                        >
                                            <div className="p-4 border-b border-border flex justify-between items-center bg-muted/50">
                                                <h3 className="font-semibold">Notifications</h3>
                                                <div className="flex gap-2">
                                                    <button onClick={markAllAsRead} className="text-xs text-primary hover:underline">Mark read</button>
                                                    <button onClick={clearAllNotifications} className="text-xs text-destructive hover:underline">Clear all</button>
                                                </div>
                                            </div>
                                            <div className="max-h-64 overflow-y-auto">
                                                {notifications.length > 0 ? (
                                                    notifications.map(n => (
                                                        <div key={n._id} className={`p-4 border-b border-border last:border-0 hover:bg-muted/50 transition-colors ${!n.read ? 'bg-primary/5' : ''}`}>
                                                            <p className="text-sm text-foreground mb-1">{n.message}</p>
                                                            <span className="text-xs text-gray-500">{new Date(n.date).toLocaleString()}</span>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="p-8 text-center text-gray-500 text-sm">No notifications</div>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}

                        <div className="md:border-l md:border-border md:pl-4 flex items-center gap-3">
                            {user ? (
                                <div className="flex items-center gap-4">
                                    <div className="hidden md:flex flex-col items-end mr-2">
                                        <span className="text-muted-foreground text-sm font-medium">Hi, {user.name}</span>
                                        <span className="text-secondary text-xs font-bold">Wallet: ${user.walletBalance?.toLocaleString() || 0}</span>
                                    </div>
                                    <Link to="/profile">
                                        <motion.button
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            className="inline-flex text-white bg-primary hover:bg-primary/90 focus:ring-4 focus:outline-none focus:ring-primary/20 font-medium rounded-full text-xs px-4 py-2 text-center items-center gap-2"
                                        >
                                            <User size={14} /> Profile
                                        </motion.button>
                                    </Link>
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handleLogoutClick}
                                        className="text-destructive-foreground bg-destructive hover:bg-destructive/90 focus:ring-4 focus:outline-none focus:ring-destructive/30 font-medium rounded-full text-xs px-4 py-2 text-center inline-flex items-center gap-2"
                                    >
                                        <LogOut size={14} /> Logout
                                    </motion.button>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <Link to="/login">
                                        <motion.button
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            className="text-primary-foreground bg-primary/10 hover:bg-primary/20 backdrop-blur-sm border border-primary/20 font-medium rounded-full text-sm px-6 py-2 transition-all"
                                        >
                                            Login
                                        </motion.button>
                                    </Link>
                                    <Link to="/register">
                                        <motion.button
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            className="text-primary-foreground bg-primary hover:bg-primary/90 font-medium rounded-full text-sm px-6 py-2 transition-all shadow-lg hover:shadow-xl"
                                        >
                                            Sign Up
                                        </motion.button>
                                    </Link>
                                </div>
                            )}
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                data-collapse-toggle="navbar-sticky"
                                type="button"
                                className="inline-flex items-center p-2 w-10 h-10 justify-center text-sm text-gray-500 rounded-lg md:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200"
                                aria-controls="navbar-sticky"
                                aria-expanded={isOpen}
                            >
                                <span className="sr-only">Open main menu</span>
                                {isOpen ? <X /> : <Menu />}
                            </button>
                        </div>
                    </div>

                    <div className={`items-center justify-between w-full md:flex md:w-auto md:order-1 ${isOpen ? 'block h-screen absolute top-16 left-0 bg-background p-4' : 'hidden'}`} id="navbar-sticky">
                        <ul className="flex flex-col p-4 md:p-0 mt-4 font-medium md:space-x-8 rtl:space-x-reverse md:flex-row md:mt-0 md:bg-transparent">
                            <li>
                                <Link to="/" className="block py-2 px-3 text-foreground rounded md:bg-transparent md:p-0 hover:text-secondary transition-colors" aria-current="page">Home</Link>
                            </li>

                            {/* Destinations Dropdown */}
                            <li
                                className="relative group"
                                onMouseEnter={() => setDropdownOpen('destinations')}
                                onMouseLeave={() => setDropdownOpen(null)}
                            >
                                <button className="flex items-center py-2 px-3 text-muted-foreground rounded hover:text-secondary md:p-0 transition-colors w-full md:w-auto justify-between">
                                    Destinations <ChevronDown className="ml-1 w-4 h-4" />
                                </button>

                                <AnimatePresence>
                                    {dropdownOpen === 'destinations' && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute left-0 mt-0 w-48 bg-card border border-border rounded-xl shadow-2xl py-2 z-50 overflow-hidden backdrop-blur-xl"
                                        >
                                            {countries.map(country => (
                                                <Link
                                                    key={country}
                                                    to={`/rooms?location=${country}`}
                                                    className="block px-4 py-3 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                                                >
                                                    {country}
                                                </Link>
                                            ))}
                                            <div className="border-t border-border mt-2 pt-2">
                                                <Link to="/rooms" className="block px-4 py-2 text-xs text-center text-secondary uppercase tracking-wider font-bold hover:underline">
                                                    View All
                                                </Link>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </li>

                            {user && (
                                <>
                                    <li className="md:hidden"> {/* Only show on mobile */}
                                        <Link to="/profile" className="block py-2 px-3 text-muted-foreground rounded hover:text-accent md:p-0 transition-colors">Profile</Link>
                                    </li>
                                    {user.role === 'admin' && (
                                        <li>
                                            <Link to="/admin/dashboard" className="block py-2 px-3 text-accent font-bold rounded md:p-0 transition-colors">Admin</Link>
                                        </li>
                                    )}
                                </>
                            )}
                            <li>
                                <Link to="/about" className="block py-2 px-3 text-muted-foreground rounded hover:text-accent md:p-0 transition-colors">About</Link>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>

            {/* Logout Confirmation Modal */}
            <ConfirmationModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={confirmLogout}
                title="Log Out"
                message="Are you sure you want to log out? You will need to sign in again to access your account."
                confirmText="Log Out"
                icon={LogOut}
                type="danger"
            />
        </>
    );
};

export default Navbar;
