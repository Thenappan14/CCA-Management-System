import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/logo.png';
import attendanceIcon from '../assets/attendance.svg';
import playersIcon from '../assets/players.svg';
import helpdeskImage from '../assets/helpdesk.svg';
import calendar from '../assets/calendar.svg';
import achievements from '../assets/trophy.svg';
import resources from '../assets/resource.svg';

function HomePage() {
    const navigate = useNavigate();
    const location = useLocation(); // Get the location object to extract state
    const [userName, setUserName] = useState("");

    // Handle Logout and clear localStorage
    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/signIn';
    };

    // Extract userId from location state
    const userId = location.state?.userId;

    useEffect(() => {
        const userId = location.state?.userId || localStorage.getItem("userId"); // Fallback to localStorage if userId is not passed via location

        if (!userId) {
            console.error("User ID is missing. Ensure it is passed correctly during navigation.");
            navigate('/signIn'); // Redirect if userId is not found
            return;
        }

        const fetchUser = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                console.error("No token found. Redirecting to login.");
                navigate("/signIn"); // Redirect to login if no token
                return;
            }

            try {
                const response = await fetch(`http://localhost:5050/players/user/${userId}`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`, // Token in header
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    setUserName(data.user.name);
                } else {
                    console.error("Failed to fetch user details");
                }
            } catch (error) {
                console.error("Error fetching user details:", error);
            }
        };

        fetchUser();
    }, [location.state?.userId]);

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
                        href="/Support"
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
                        onClick={() => handleCardClick('/staffAttendance')}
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
                        onClick={() => handleCardClick('/StaffCalendar')}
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
                        onClick={() => handleCardClick('/staffPlayers')}
                    >
                        <img
                            src={playersIcon}
                            alt="Players Icon"
                            style={{ width: '50px', filter: 'invert(1)', marginBottom: '10px' }}
                        />
                        <p style={cardTextStyle}>Players</p>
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
                        onClick={() => handleCardClick('/Support')}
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
