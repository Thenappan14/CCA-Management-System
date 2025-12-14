import React from 'react';
import { Navigate } from 'react-router-dom'; // Use Navigate instead of Redirect

const ProtectedRoute = ({ element: Element, ...rest }) => {
    const userIdentity = localStorage.getItem('userIdentity'); // Get the role from localStorage

    if (userIdentity !== 'Staff') {
        // Show an alert if the user is trying to access an unauthorized page
        window.alert("You are not authorized to access this page. Redirecting to the login page.");
        return <Navigate to="/signIn" />; // Redirect to sign-in if the user is not staff
    }

    return <Element {...rest} />;
};

export default ProtectedRoute;
