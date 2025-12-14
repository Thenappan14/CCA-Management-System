import React from 'react';
import teamImage from '../assets/team.avif';
import logo from '../assets/logo.png';

function Starting() {
    return (
        <div style={{ fontFamily: 'Arial, sans-serif', height: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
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
                <img
                    src={logo}
                    alt="BounceHub Logo"
                    style={{
                        height: '240px',
                    }}
                />
                <nav style={{ display: 'flex', gap: '30px' }}>
                    <a
                        href="/signIn"
                        style={{
                            color: 'white',
                            textDecoration: 'none',
                            fontSize: '26px',
                            alignSelf: 'center',
                        }}
                    >
                        Login
                    </a>
                    <a
                        href="/signUp"
                        style={{
                            color: 'white',
                            textDecoration: 'none',
                            fontSize: '26px',
                            alignSelf: 'center',
                        }}
                    >
                        Sign Up
                    </a>
                </nav>
            </header>

            {/* Main Content */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between', // Ensures left and right sections are spaced
                    alignItems: 'center', // Vertically align content
                    flex: '1',
                    marginTop: '120px',
                    marginLeft: "80px", // Offset for fixed navbar
                    padding: '0 50px', // Add horizontal padding for spacing
                }}
            >
                {/* Left Section */}
                <div style={{ flex: '1', marginRight: '20px' }}> {/* Use flex to distribute space */}
                    <h2>Champions are made in the moments no one sees</h2>
                    <p>
                        At BounceHub, we’re revolutionizing the way we manage and
                        support our basketball team. Whether you’re a player,
                        coach, or part of the support staff, BounceHub provides an
                        all-in-one platform to stay organized, track performance,
                        and build stronger team dynamics. From game schedules to
                        player stats, training updates, and team announcements,
                        everything you need is just a click away. Join us in pushing
                        the limits and elevating our game both on and off the court.
                    </p>
                    <p>
                        <strong>
                            Let’s make Temasek Polytechnic proud, one bounce at a
                            time!
                        </strong>
                    </p>
                    <button
                        style={{
                            backgroundColor: 'black',
                            color: 'white',
                            padding: '10px 20px',
                            fontSize: '16px',
                            border: 'none',
                            cursor: 'pointer',
                        }}
                        onClick={() =>
                            (window.location.href = '/signUp')
                        }
                    >
                        Create Account
                    </button>
                </div>

                {/* Right Section */}
                <div style={{ flex: '1', display: 'flex', justifyContent: 'end' }}>
                    <img
                        src={teamImage}
                        alt="Team Image"
                        style={{
                            borderRadius: '10px',
                            width: '600px',
                            height: 'auto',
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

export default Starting;
