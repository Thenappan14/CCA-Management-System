import jwt from 'jsonwebtoken';

// Secret key for signing JWT (use an environment variable in production)
const secretKey = "hello_welcome_to_fweb_project_secret_key";

// Function to generate a JWT token
export const generateToken = (user) => {
    return jwt.sign(
        { id: user._id, identity: user.identity }, // Payload with user info
        secretKey, // Secret key
        { expiresIn: '3h' } // Token expiration time (1 hour)
    );
};

// Function to verify the JWT token
export const verifyToken = (token) => {
    return jwt.verify(token, secretKey);
};
