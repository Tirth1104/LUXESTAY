import { motion } from 'framer-motion';
import { Star, Award, Users, Globe, CheckCircle, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

const About = () => {
    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Hero Section */}
            <div className="relative py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80"
                        alt="Luxury Hotel"
                        className="w-full h-full object-cover opacity-20"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background"></div>
                </div>

                <div className="relative z-10 max-w-7xl mx-auto text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-6xl font-bold mb-6"
                    >
                        Redefining <span className="text-primary">Luxury</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed"
                    >
                        Welcome to LuxeStay, where we believe that every journey should be an unforgettable experience.
                        Our curated collection of premium properties ensures that whether you're traveling for business or leisure,
                        you'll always find a home away from home that exceeds your expectations.
                    </motion.p>
                </div>
            </div>

            {/* Values Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="bg-card/50 backdrop-blur-sm p-8 rounded-3xl border border-border hover:border-primary/30 transition-colors"
                    >
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                            <Star className="w-6 h-6 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold mb-4">World-Class Service</h3>
                        <p className="text-gray-400">
                            Our dedicated concierge team is available 24/7 to ensure your stay is seamless and personalized to your preferences.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 }}
                        className="bg-card/50 backdrop-blur-sm p-8 rounded-3xl border border-border hover:border-secondary/30 transition-colors"
                    >
                        <div className="w-12 h-12 bg-secondary/10 rounded-2xl flex items-center justify-center mb-6">
                            <Shield className="w-6 h-6 text-secondary" />
                        </div>
                        <h3 className="text-xl font-bold mb-4">Secure & Private</h3>
                        <p className="text-gray-400">
                            Your privacy and security are our top priorities. We employ state-of-the-art measures to keep your data and stay protected.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 }}
                        className="bg-card/50 backdrop-blur-sm p-8 rounded-3xl border border-border hover:border-purple-500/30 transition-colors"
                    >
                        <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-6">
                            <Users className="w-6 h-6 text-purple-500" />
                        </div>
                        <h3 className="text-xl font-bold mb-4">Community Focused</h3>
                        <p className="text-gray-400">
                            We believe in sustainable tourism and giving back to the local communities where our properties are located.
                        </p>
                    </motion.div>
                </div>
            </div>


            {/* Stats Section */}
            <div className="bg-card/30 rounded-[3rem] p-12 md:p-20 relative overflow-hidden mb-24 max-w-7xl mx-auto border border-border">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent pointer-events-none" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-12 relative z-10">
                    <div className="text-center">
                        <div className="text-4xl md:text-5xl font-bold text-foreground mb-2">50+</div>
                        <div className="text-gray-400 uppercase tracking-wider text-sm">Destinations</div>
                    </div>
                    <div className="text-center">
                        <div className="text-4xl md:text-5xl font-bold text-foreground mb-2">10k+</div>
                        <div className="text-gray-400 uppercase tracking-wider text-sm">Happy Guests</div>
                    </div>
                    <div className="text-center">
                        <div className="text-4xl md:text-5xl font-bold text-foreground mb-2">150+</div>
                        <div className="text-gray-400 uppercase tracking-wider text-sm">Luxury Rooms</div>
                    </div>
                    <div className="text-center">
                        <div className="text-4xl md:text-5xl font-bold text-foreground mb-2">4.9</div>
                        <div className="text-gray-400 uppercase tracking-wider text-sm">Average Rating</div>
                    </div>
                </div>
            </div>

            {/* CTA */}
            <div className="text-center pb-24">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Ready to experience the extraordinary?</h2>
                <Link to="/rooms" className="inline-flex items-center px-8 py-4 bg-primary text-primary-foreground font-bold rounded-full hover:scale-105 transition-transform">
                    Book Your Stay <CheckCircle className="ml-2 w-5 h-5" />
                </Link>
            </div>
        </div>
    );
};

export default About;
