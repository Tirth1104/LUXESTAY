import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Star, Wifi, Coffee, MapPin, Globe } from 'lucide-react';

const homeImages = [
    "/images/hero/hero_1.png", // Grand Facade
    "/images/hero/hero_2.png", // Tropical Pool
    "/images/hero/hero_3.png", // Luxury Interior
    "/images/hero/hero_4.png", // Fine Dining
    "/images/hero/hero_5.png"  // Zen Spa
];

const newCountries = [
    { name: "France", image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=1000", desc: "Romance in Paris" },
    { name: "Italy", image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?q=80&w=1000", desc: "History & Coastlines" },
    { name: "Greece", image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1000", desc: "Islands of Santorini" },
    { name: "Maldives", image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?q=80&w=1000", desc: "Tropical Paradise" },
    { name: "UAE", image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?q=80&w=1000", desc: "Luxury in Dubai" },
    { name: "Japan", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1000", desc: "Zen & Modernity" },
    { name: "Thailand", image: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=1000", desc: "Exotic Escapes" },
    { name: "Australia", image: "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?q=80&w=1000", desc: "Outback To Ocean" },
    { name: "Brazil", image: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?q=80&w=1000", desc: "Vibrant Culture" },
    { name: "Mexico", image: "https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?q=80&w=1000", desc: "Caribbean Dreams" },
    { name: "India", image: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?q=80&w=1000", desc: "Taj Mahal & Culture" },
    { name: "Germany", image: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?q=80&w=1000", desc: "Castles & History" },
    { name: "Canada", image: "https://images.unsplash.com/photo-1503614472-8c93d56e92ce?q=80&w=1000", desc: "Nature & Mountains" }
];

const Home = () => {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentImageIndex((prev) => (prev + 1) % homeImages.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const fadeIn = {
        hidden: { opacity: 0, y: 50 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
    };

    return (
        <div className="bg-background text-foreground overflow-hidden font-sans">
            {/* HERO SECTION */}
            <section className="relative h-screen flex items-center justify-center overflow-hidden">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentImageIndex}
                        initial={{ opacity: 0, scale: 1.1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.5 }}
                        className="absolute inset-0 z-0"
                    >
                        <img
                            src={homeImages[currentImageIndex]}
                            alt="Background"
                            className="w-full h-full object-cover opacity-60"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background"></div>
                    </motion.div>
                </AnimatePresence>

                <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
                    <motion.h1
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="text-5xl md:text-8xl font-bold tracking-tighter mb-6 text-foreground drop-shadow-2xl"
                    >
                        LUXE<span className="text-secondary">STAY</span>
                    </motion.h1>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 0.8 }}
                        className="flex flex-col items-center"
                    >
                        <p className="text-lg md:text-2xl text-muted-foreground mb-8 font-light tracking-wide max-w-2xl">
                            {t('hero_tagline_part1')} <br />
                            <span className="text-accent italic">{t('hero_tagline_part2')}</span>
                        </p>

                        <div className="flex gap-4">
                            <Link to="/rooms" className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-bold text-lg transition-all hover:scale-105 hover:shadow-xl flex items-center">
                                {t('explore_rooms')} <ArrowRight className="ml-2" />
                            </Link>
                            {!user && (
                                <Link to="/register" className="px-6 py-3 bg-background/20 backdrop-blur-md border border-white/20 hover:bg-background/30 text-white rounded-full font-bold text-lg transition-all hover:scale-105">
                                    {t('join_the_club')}
                                </Link>
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* Scroll Indicator */}
                <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute bottom-10 left-1/2 -translate-x-1/2 text-gray-400"
                >
                    <div className="w-6 h-10 border-2 border-muted-foreground rounded-full flex justify-center p-1">
                        <div className="w-1 h-3 bg-muted-foreground rounded-full"></div>
                    </div>
                </motion.div>
            </section>

            {/* NEW LOCATIONS GRID */}
            <section className="py-16 px-4 md:px-12 bg-background">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={fadeIn}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl md:text-5xl font-bold mb-4">
                            Destinations <span className="text-accent">Unveiled</span>
                        </h2>
                        <div className="w-24 h-1 bg-accent mx-auto rounded-full mb-6"></div>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-light">
                            From the romance of Paris to the beaches of mesmerizing Maldives.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {newCountries.map((country, index) => (
                            <motion.div
                                key={country.name}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.05 }}
                                className={`group relative rounded-2xl overflow-hidden cursor-pointer shadow-lg ${index === 0 || index === 5 ? 'md:col-span-2' : ''}`}
                            >
                                <Link to={`/rooms?location=${country.name}`} className="block w-full h-full relative">
                                    <div className="aspect-[4/3] w-full h-full relative">
                                        <img
                                            src={country.image}
                                            alt={country.name}
                                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

                                        <div className="absolute bottom-0 left-0 p-6 w-full">
                                            <h3 className="text-2xl font-bold text-white mb-1 flex items-center">
                                                <MapPin className="w-5 h-5 mr-2 text-accent" /> {country.name}
                                            </h3>
                                            <p className="text-gray-200 text-sm transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                                                {country.desc}
                                            </p>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FEATURES / SERVICES */}
            <section className="py-16 bg-card border-y border-border">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                    <motion.div
                        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}
                        className="p-8 rounded-2xl bg-card hover:bg-accent/10 transition-colors border border-border shadow-sm"
                    >
                        <Globe className="w-12 h-12 text-accent mx-auto mb-6" />
                        <h3 className="text-2xl font-bold mb-4">Global Access</h3>
                        <p className="text-muted-foreground">Seamless booking in over 20+ countries worldwide.</p>
                    </motion.div>
                    <motion.div
                        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} transition={{ delay: 0.2 }}
                        className="p-8 rounded-2xl bg-card hover:bg-accent/10 transition-colors border border-border shadow-sm"
                    >
                        <Star className="w-12 h-12 text-accent mx-auto mb-6" />
                        <h3 className="text-2xl font-bold mb-4">5-Star Standards</h3>
                        <p className="text-muted-foreground">Every room is vetted for quality, view, and amenities.</p>
                    </motion.div>
                    <motion.div
                        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} transition={{ delay: 0.4 }}
                        className="p-8 rounded-2xl bg-card hover:bg-accent/10 transition-colors border border-border shadow-sm"
                    >
                        <Coffee className="w-12 h-12 text-accent mx-auto mb-6" />
                        <h3 className="text-2xl font-bold mb-4">Concierge Service</h3>
                        <p className="text-muted-foreground">24/7 support for your perfect getaway.</p>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Home;
