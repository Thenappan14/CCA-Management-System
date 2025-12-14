import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/logo.png';
import attendanceIcon from '../assets/attendance.svg';
import playersIcon from '../assets/players.svg';
import helpdeskImage from '../assets/helpdesk.svg';
import calendar from '../assets/calendar.svg';
import achievements from '../assets/trophy.svg';
import resources from '../assets/resource.svg';
import profile from '../assets/user.svg';

function HomePage() {
    const navigate = useNavigate();
    const location = useLocation(); // Get the location object to extract state
    const [userName, setUserName] = useState("");

    // Extract userId from location state
    const userId = location.state?.userId;

    // Handle Logout and clear localStorage
    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/signIn';
    };

    // Check for authentication token in localStorage
    useEffect(() => {
        // Attempt to retrieve userId from localStorage
        const userIdFromStorage = localStorage.getItem('userId');

        // If no userId, redirect to the sign-in page
        if (!userIdFromStorage) {
            console.error("User ID is missing. Redirecting to login.");
            window.location.href = '/signIn'; // Redirect to login page if userId is missing
            return;
        }

        // Fetch user details with the retrieved userId
        const fetchUser = async () => {
            const token = localStorage.getItem('token'); // Get token from localStorage

            // If no token, redirect to login
            if (!token) {
                console.error("No token found. Redirecting to login.");
                window.location.href = '/signIn'; // Redirect to login page if token is missing
                return;
            }

            try {
                const response = await fetch(`http://localhost:5050/players/user/${userIdFromStorage}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`, // Add token in the request header
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    setUserName(data.user.name); // Set the user's name from the response
                } else {
                    console.error("Failed to fetch user details:", response.statusText);
                }
            } catch (error) {
                console.error("Error fetching user details:", error);
            }
        };

        // Fetch user details using the stored userId
        fetchUser();
    }, []); // Empty dependency array to run only on component mount

    const handleCardClick = (route) => {
        navigate(route);
    };

    return (
        <div style={{ fontFamily: 'Arial, sans-serif', height: '100vh' }}>
            {/* Header: Updated Navbar */}
            <header
                style={{
                    backgroundColor: 'black',
                    padding: '10px 40px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    height: '100px',
                    color: 'white',
                    position: 'fixed',
                    top: '0',
                    left: '0',
                    right: '0',
                    zIndex: '1000',
                }}
            >
                {/* Logo */}
                <img
                    src={logo}
                    alt="BounceHub Logo"
                    style={{
                        height: '240px',
                    }}
                />

                {/* Navigation */}
                <nav style={{ display: 'flex', gap: '30px' }}>
                    <a
                        style={{
                            color: '#FF8778',
                            textDecoration: 'none',
                            fontSize: '26px',
                            alignSelf: 'center',
                            fontWeight: 'bold',
                        }}
                    >
                        Home
                    </a>
                    <a
                        href="#"
                        onClick={handleLogout}  // Call the handleLogout function when clicking logout
                        style={{
                            color: 'white',
                            textDecoration: 'none',
                            fontSize: '26px',
                            alignSelf: 'center',
                        }}
                    >
                        Logout
                    </a>
                    <a
                        href="/studentSupport"
                        style={{
                            color: 'white',
                            textDecoration: 'none',
                            fontSize: '26px',
                            alignSelf: 'center',
                        }}
                    >
                        Support
                    </a>
                </nav>
            </header>

            {/* Main Content */}
            <div
                style={{
                    padding: '120px 40px 20px', // Adjust for fixed navbar
                    textAlign: 'center',
                }}
            >
                <h2 style={{ fontSize: '2rem', marginBottom: '30px' }}>
                    Welcome to BounceHub, <span style={{ fontWeight: 'bold' }}>{userName || "Guest"}!</span>
                </h2>

                {/* Grid Section */}
                <div style={cardGridStyle}>
                    <div
                        style={{ ...cardStyle, backgroundColor: '#2C3E50', color: 'white' }}
                        onClick={() => handleCardClick('/studentAttendance')}
                    >
                        <img
                            src={attendanceIcon}
                            alt="Attendance Icon"
                            style={{ width: '50px', filter: 'invert(1)', marginBottom: '10px' }}
                        />
                        <p style={cardTextStyle}>Attendance</p>
                    </div>
                    <div
                        style={{
                            ...cardStyle,
                            backgroundColor: '#BDC3C7', // Background color
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            color: 'rgb(44, 62, 80)',
                        }}
                        onClick={() => handleCardClick('/studentCalendar')}
                    >
                        {/* Calendar Image */}
                        <img
                            src={calendar}
                            alt="Calendar Icon"
                            style={{ width: '50px', marginBottom: '10px' }}
                        />
                        <p style={cardTextStyle}>Calendar</p>
                    </div>
                    <div
                        style={{ ...cardStyle, backgroundColor: '#2C3E50', color: 'white' }}
                        onClick={() => handleCardClick('/studentProfile')}
                    >
                        <img
                            src={profile}
                            alt="Players Icon"
                            style={{ width: '50px', filter: 'invert(1)', marginBottom: '10px' }}
                        />
                        <p style={cardTextStyle}>Profile</p>
                    </div>
                    <div
                        style={{
                            ...cardStyle,
                            backgroundColor: '#BDC3C7',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            color: 'rgb(44, 62, 80)',
                        }}
                    >
                        {/* Achievements Image */}
                        <img
                            src={achievements}
                            alt="Achievements Icon"
                            style={{ width: '50px', marginBottom: '10px' }}
                        />
                        <p style={cardTextStyle}>Achievements</p>
                    </div>
                    <div
                        style={{
                            ...cardStyle,
                            backgroundColor: '#2C3E50',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                        }}
                    >
                        {/* Image for Resources */}
                        <img
                            src={resources}
                            alt="Resources Icon"
                            style={{
                                width: '50px',
                                marginBottom: '10px',
                                filter: 'invert(1)',
                            }}
                        />
                        <p style={cardTextStyle}>Resources</p>
                    </div>
                    <div
                        style={{
                            ...cardStyle,
                            backgroundColor: '#BDC3C7', // Background color
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            color: 'rgb(44, 62, 80)',
                        }}
                        onClick={() => handleCardClick('/studentSupport')}
                    >
                        {/* Helpdesk Image */}
                        <img
                            src={helpdeskImage}
                            alt="Helpdesk Icon"
                            style={{ width: '50px', marginBottom: '10px' }}
                        />
                        <p style={cardTextStyle}>IT Support</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Styles
const cardGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '40px',
    maxWidth: '1100px',
    margin: '0 auto',
};

const cardStyle = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '1.5rem',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    height: '200px',
};

const cardTextStyle = {
    marginTop: '10px',
    fontWeight: 'bold',
};

export default HomePage;
