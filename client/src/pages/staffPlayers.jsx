import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import logo from '../assets/logo.png';
import edit from '../assets/edit.svg';
import trash from '../assets/delete.svg';

function Players() {
    const [players, setPlayers] = useState([]); // State to store players data
    const [error, setError] = useState('');

    const navigate = useNavigate(); // Hook for navigation

    useEffect(() => {
        const token = localStorage.getItem('token'); // Retrieve token from localStorage

        if (!token) {
            setError('Error: No token provided');
            return;
        }

        fetch('http://localhost:5050/players', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`, // Attach token in Authorization header
            },
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Failed to fetch players data');
                }
                return response.json();
            })
            .then((data) => setPlayers(data))
            .catch((err) => setError(err.message));
    }, []);

    const handleAddPlayer = () => {
        navigate('/addPlayer'); // Navigate to Add Player Page
    };

    const handleEditPlayer = async (id) => {
        navigate(`/editPlayer/${id}`);
    };

    const handleDeletePlayer = async (id) => {
        console.log(`Deleting player with ID: ${id}`);

        const token = localStorage.getItem('token'); // Get token from localStorage

        try {
            const response = await fetch(`http://localhost:5050/players/${id}`, {
                method: "DELETE",
                headers: {
                    'Authorization': `Bearer ${token}`, // Include the token in the header
                },
            });

            if (response.ok) {
                alert("Player deleted successfully!");

                // Update the state to remove the deleted player
                setPlayers((prevPlayers) => prevPlayers.filter((player) => player._id !== id));
            } else {
                const result = await response.json();
                console.error("Error deleting player:", result.message);
                alert(`Failed to delete player: ${result.message}`);
            }
        } catch (error) {
            console.error("Error:", error);
            alert("An error occurred while deleting the player.");
        }
    };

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
                        href="/staffHome"
                        style={{
                            color: 'white',
                            textDecoration: 'none',
                            fontSize: '26px',
                            alignSelf: 'center',
                            fontWeight: 'bold',
                        }}
                    >
                        Home
                    </a>
                    <a
                        href="/signIn"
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
            <main style={{ marginTop: '120px', padding: '20px 40px' }}>
                {/* Top Section: Header and Add Button */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h1 style={{ fontSize: '2rem', color: 'black', margin: '0' }}>Players</h1>
                    <button
                        onClick={handleAddPlayer} // Navigate on button click
                        style={{
                            padding: '10px 20px',
                            fontSize: '16px',
                            backgroundColor: '#FF8778',
                            color: 'black',
                            border: 'none',
                            cursor: 'pointer',
                            borderRadius: '5px',
                        }}
                    >
                        Add Player
                    </button>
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
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                                        {/* Left Section: Player details */}
                                        <div style={{ textAlign: 'left', color: '#7F8C8D' }}>
                                            <p style={{ margin: '5px 0' }}>{player.position}</p>
                                            <h3 style={{ margin: '5px 0', color: 'black' }}>{player.name}</h3>
                                            <p style={{ margin: '5px 0' }}>{player.year}</p>
                                        </div>

                                        {/* Right Section: Edit and Delete Icons */}
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <img
                                                src={edit}
                                                alt="Edit"
                                                style={{
                                                    width: '20px',
                                                    cursor: 'pointer',
                                                    filter: 'invert(46%) sepia(99%) saturate(7444%) hue-rotate(343deg) brightness(101%) contrast(100%)',
                                                }}
                                                onClick={() => handleEditPlayer(player._id)}
                                            />
                                            <img
                                                src={trash}
                                                alt="Delete"
                                                style={{
                                                    width: '20px',
                                                    cursor: 'pointer',
                                                    filter: 'invert(46%) sepia(99%) saturate(7444%) hue-rotate(343deg) brightness(101%) contrast(100%)',
                                                }}
                                                onClick={() => handleDeletePlayer(player._id)}
                                            />
                                        </div>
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
const navLinkStyle = {
    color: 'white',
    textDecoration: 'none',
    fontSize: '26px',
    alignSelf: 'center',
};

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

export default Players;
