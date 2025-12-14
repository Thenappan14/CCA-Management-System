import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

function PlayerProfile() {
    const [userDetails, setUserDetails] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [passwordInput, setPasswordInput] = useState(""); // User-entered password
    const [passwordVerified, setPasswordVerified] = useState(false); // If password is verified
    const navigate = useNavigate();

    useEffect(() => {
        // Check if the user is authenticated (token must be present)
        const token = localStorage.getItem('token');
        const storedUserId = localStorage.getItem("userId");

        if (!token || !storedUserId) {
            // If no token or userId in localStorage, redirect to signIn
            window.alert("You are not authorized to view this page. Please log in.");
            navigate("/signIn");
            return;
        }

        const fetchUserDetails = async () => {
            try {
                const response = await fetch(`http://localhost:5050/players/userinfo/${storedUserId}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`, // Pass the token in the header
                    },
                });

                if (response.ok) {
                    const result = await response.json();
                    setUserDetails(result.user); // Set the user details from the response
                } else {
                    const errorResult = await response.json();
                    console.error("Failed to fetch user details:", errorResult.message);
                    setError(errorResult.message || "Failed to fetch user details.");
                }
            } catch (err) {
                console.error("Error fetching user details:", err);
                setError("Failed to connect to the server.");
            } finally {
                setLoading(false);
            }
        };

        fetchUserDetails();
    }, [navigate]);

    const handlePasswordVerify = () => {
        if (passwordInput === userDetails.password) {
            setPasswordVerified(true);
            setError("");
        } else {
            setError("Incorrect password. Please try again.");
        }
    };

    const handleEditProfile = () => {
        navigate("/editProfile"); // Navigate to the Edit Profile page
    };

    if (loading) {
        return <p style={{ textAlign: "center" }}>Loading...</p>;
    }

    return (
        <div style={{ fontFamily: "Arial, sans-serif", display: "flex", flexDirection: "column", minHeight: "100vh" }}>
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
                        height: '240px', // Adjust the size
                    }}
                />

                {/* Navigation */}
                <nav style={{ display: 'flex', gap: '30px' }}>
                    <a
                        href="/studentHome"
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
                        href="/signin"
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
                    display: "grid",
                    gridTemplateColumns: "1fr 3fr",
                    gap: "20px",
                    marginTop: "120px",
                    padding: "20px",
                    alignItems: "start",
                }}
            >
                {/* Sidebar */}
                <div
                    style={{
                        textAlign: "center",
                        border: "1px solid #ddd",
                        borderRadius: "10px",
                        padding: "20px",
                        backgroundColor: "#f9f9f9",
                    }}
                >
                    <img
                        src={userDetails.image ? `http://localhost:5050${userDetails.image}` : "https://via.placeholder.com/150"}
                        alt={userDetails.name || "User Image"}
                        style={{
                            width: "150px",
                            height: "150px",
                            borderRadius: "50%",
                            objectFit: "cover",
                            marginBottom: "10px",
                        }}
                    />
                    <h3 style={{ fontSize: "20px", marginBottom: "10px" }}>{userDetails.name}</h3>
                </div>

                {/* User Details */}
                <div
                    style={{
                        padding: "20px",
                        border: "1px solid #ddd",
                        borderRadius: "10px",
                        backgroundColor: "#f9f9f9",
                    }}
                >
                    {!passwordVerified ? (
                        <div>
                            <h2 style={{ fontSize: "24px", marginBottom: "20px", borderBottom: "1px solid #ddd", paddingBottom: "10px" }}>
                                Verify Password
                            </h2>
                            <p style={{ color: "red" }}>{error}</p>
                            <input
                                type="password"
                                placeholder="Enter your password"
                                value={passwordInput}
                                onChange={(e) => setPasswordInput(e.target.value)}
                                style={{ width: "100%", padding: "10px", marginBottom: "20px" }}
                            />
                            <button
                                onClick={handlePasswordVerify}
                                style={{
                                    padding: "10px 20px",
                                    backgroundColor: "#FF8778",
                                    border: "none",
                                    color: "white",
                                    cursor: "pointer",
                                    borderRadius: "5px",
                                }}
                            >
                                Verify
                            </button>
                        </div>
                    ) : (
                        <div>
                            <h2 style={{ fontSize: "24px", marginBottom: "20px", borderBottom: "1px solid #ddd", paddingBottom: "10px" }}>
                                Account Details
                            </h2>
                            <div style={{ lineHeight: "2" }}>
                                <p>
                                    <strong>Identity:</strong> {userDetails.identity || "N/A"}
                                </p>
                                <p>
                                    <strong>Name:</strong> {userDetails.name || "N/A"}
                                </p>
                                <p>
                                    <strong>Email:</strong> {userDetails.email || "N/A"}
                                </p>
                                <p>
                                    <strong>Student/Staff ID:</strong> {userDetails.staffStudentID || "N/A"}
                                </p>
                            </div>
                            <button
                                onClick={handleEditProfile}
                                style={{
                                    padding: "10px 20px",
                                    marginTop: "20px",
                                    backgroundColor: "#FF8778",
                                    border: "none",
                                    color: "white",
                                    cursor: "pointer",
                                    borderRadius: "5px",
                                }}
                            >
                                Edit Profile
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default PlayerProfile;
