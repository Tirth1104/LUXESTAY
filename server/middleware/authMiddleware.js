const jwt = require('jsonwebtoken');
const JsonDb = require('../utils/jsonDb');
const User = new JsonDb('users');

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];

            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'luxe_stay_secret_fallback_key');

            // Try to find user in Encrypted DB first, then Old DB
            const EncryptedUser = new JsonDb('encrypted_users');
            let user = await EncryptedUser.findById(decoded.id);

            if (!user) {
                user = await User.findById(decoded.id);
            }

            if (user) {
                const { password, ...userWithoutPassword } = user;
                req.user = userWithoutPassword;
                next();
            } else {
                res.status(401).json({ message: 'Not authorized, user not found' });
            }
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as an admin' });
    }
};

const staff = (req, res, next) => {
    if (req.user && (req.user.role === 'staff' || req.user.role === 'admin')) {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as staff' });
    }
};

module.exports = { protect, admin, staff };
