import { verifyToken } from '../utils/jwt.mjs';  // Import verifyToken function

// Middleware to authenticate the user
export const authenticateToken = (req, res, next) => {
    const token = req.header("Authorization")?.split(" ")[1]; // Extract token from Authorization header

    if (!token) {
        return res.status(401).send({ message: "Access denied. No token provided." });
    }

    try {
        const decoded = verifyToken(token); // Verify token
        req.user = decoded; // Attach user info to the request object
        next(); // Call the next middleware or route handler
    } catch (error) {
        return res.status(403).send({ message: "Invalid or expired token." }); // Token invalid or expired
    }
};