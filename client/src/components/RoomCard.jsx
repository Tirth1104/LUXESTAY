import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Wifi, User } from 'lucide-react';

const RoomCard = ({ room, index }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="group relative h-[400px] rounded-3xl overflow-hidden cursor-pointer"
        >
            <div className="absolute inset-0">
                {room.images && room.images.length > 0 ? (
                    <img
                        src={room.images[0]}
                        alt={room.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                ) : (
                    <div className="w-full h-full bg-secondary flex items-center justify-center text-muted-foreground">
                        No Image Available
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
            </div>

            <div className="absolute bottom-0 left-0 w-full p-8 text-white transform transition-transform duration-300">
                <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <p className="text-sm font-medium tracking-widest uppercase text-gray-300 mb-2">{room.type}</p>
                    <h3 className="text-3xl font-bold mb-2">{room.name}</h3>
                    <div className="flex items-center space-x-4 mb-4 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                        <span className="flex items-center text-sm"><User className="w-4 h-4 mr-1" /> 2 Guests</span>
                        <span className="flex items-center text-sm"><Wifi className="w-4 h-4 mr-1" /> Free Wifi</span>
                    </div>
                    <div className="flex justify-between items-end border-t border-white/20 pt-4">
                        <div>
                            <span className="text-2xl font-bold">${room.price}</span>
                            <span className="text-sm text-gray-400"> / night</span>
                        </div>
                        <Link
                            to={`/rooms/${room._id}`}
                            className="flex items-center justify-center w-10 h-10 rounded-full bg-white text-black hover:bg-primary hover:text-white transition-colors"
                        >
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default RoomCard;
