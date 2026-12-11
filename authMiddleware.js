
const jwt = require('jsonwebtoken');

// Authentication Middleware
function authenticateToken(req, res, next) {

    // Get token from request header
    const authHeader = req.headers['authorization'];

    // Extract token
    const token = authHeader && authHeader.split(' ')[1];

    // Check token exists
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. Token required.'
        });
    }

    // Verify JWT token
    jwt.verify(
        token,
        process.env.JWT_SECRET || 'shopeasy_dev_secret',
        (error, user) => {

            if (error) {
                return res.status(403).json({
                    success: false,
                    message: 'Invalid or expired token'
                });
            }

            // Store user information
            req.user = user;

            // Continue to next middleware or API
            next();
        }
    );
}

// Export Middleware
module.exports = authenticateToken;
