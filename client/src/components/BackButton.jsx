import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

const BackButton = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Don't show on home page
    if (location.pathname === '/') return null;

    return (
        <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)}
            className="fixed top-20 left-4 z-40 p-2 bg-card/50 backdrop-blur-md border border-gray-700/50 rounded-full text-white shadow-lg hover:bg-primary/20 transition-colors group"
            aria-label="Go Back"
        >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
        </motion.button>
    );
};

export default BackButton;
