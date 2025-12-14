import React, { useEffect, useState } from 'react';
import logo from '../assets/logo.png';

function PublicPlayers() {
    const [players, setPlayers] = useState([]); // State to store players data
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchPlayers = async () => {
            try {
                const response = await fetch('http://localhost:5050/players/public'); // Using the public route
                if (response.ok) {
                    const data = await response.json();
                    setPlayers(data); // Set the players data in state
                } else {
                    setError('Failed to fetch players data');
                }
            } catch (error) {
                setError('Error fetching players data');
            }
        };

        fetchPlayers();
    }, []);

    return (
        <div style={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#fff', minHeight: '100vh' }}>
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
                        href="/signUp"
                        style={{
                            color: 'white',
                            textDecoration: 'none',
                            fontSize: '26px',
                            alignSelf: 'center',
                        }}
                    >
                        Exit
                    </a>
                </nav>
            </header>

            {/* Main Content */}
            <main style={{ marginTop: '120px', padding: '20px 40px' }}>
                {/* Top Section: Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h1 style={{ fontSize: '2rem', color: 'black', margin: '0' }}>Players</h1>
                </div>

                {/* Error Handling */}
                {error && <p style={{ color: 'red' }}>{error}</p>}

                {/* Players Cards */}
                <div style={gridContainerStyle}>
                    {players.length > 0 ? (
                        players.map((player) => (
                            <div key={player._id} style={cardStyle}>
                                <img
                                    src={player.image ? player.image : 'https://via.placeholder.com/300'}
                                    alt={player.name}
                                    style={{
                                        width: '100%',
                                        height: '200px',
                                        borderRadius: '8px 8px 0 0',
                                        objectFit: 'cover',
                                    }}
                                />
                                <div style={cardContentStyle}>
                                    <div style={{ textAlign: 'left', color: '#7F8C8D' }}>
                                        <p style={{ margin: '5px 0' }}>{player.position}</p>
                                        <h3 style={{ margin: '5px 0', color: 'black' }}>{player.name}</h3>
                                        <p style={{ margin: '5px 0' }}>{player.year}</p>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p>No players available.</p>
                    )}
                </div>
            </main>
        </div>
    );
}

// Styles
const gridContainerStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '20px',
};

const cardStyle = {
    backgroundColor: '#F5F5F5',
    border: '1px solid #E0E0E0',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
    textAlign: 'center',
};

const cardContentStyle = {
    padding: '15px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
};

export default PublicPlayers;
