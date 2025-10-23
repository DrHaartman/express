const jwt = require('jsonwebtoken'); // Assumed for authentication. You would need to install 'jsonwebtoken'.


const asyncHandler = fn => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};


//1. Request Logging Middleware
const requestLogger = (req, res, next) => {
    const now = new Date().toISOString();
        console.log(`[${now}] ${req.method} ${req.originalUrl}`);
        next();
};

// 2. Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    // Check if the header exists and is in the correct format
    const token = authHeader && authHeader.split(' ')[1];
    // If no token is provided, return 401 Unauthorized
    if (token == null) {
        return res.status(401).json({ message: 'Authentication required: Token not provided.' });
    }
    // Verify the token using the secret key
    // NOTE: Replace 'YOUR_SECRET_KEY' with your actual environment secret
    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET || 'YOUR_SECRET_KEY', (err, user) => {
        // If the token is invalid or expired, return 403 Forbidden
        if (err) {
            return res.status(403).json({ message: 'Authentication failed: Invalid token.' });
        }
        // Attach the decoded user payload to the request object
        req.user = user; 
        // Token is valid; proceed to the next middleware or route
        next();
    });
};

//3. Centralized Error Handling Middleware
const errorHandler = (err, req, res, next) => {
    console.error(err.stack);    
    const status = err.status || 500;    
    res.status(status).json({
        message: err.message,
    });
};


// Export all middleware functions and the asyncHandler utility
module.exports = {
    asyncHandler,
    requestLogger,
    authenticateToken,
    errorHandler
};
