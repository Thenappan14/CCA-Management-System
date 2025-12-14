import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import editIcon from "../assets/edit.svg"; // Add your edit icon path

function EditPlayer() {
    const { id } = useParams(); // Get player ID from URL
    const navigate = useNavigate();
    const [playerData, setPlayerData] = useState({
        name: "",
        departmentYear: "",
        position: "",
        image: null, // Existing image or uploaded image
    });
    const [preview, setPreview] = useState(null); // Preview for uploaded or existing image

    useEffect(() => {
        // Fetch player details
        const token = localStorage.getItem('token'); // Get the token from localStorage
        const fetchPlayer = async () => {
            try {
                const response = await fetch(`http://localhost:5050/players/${id}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`, // Pass the token in the header
                    },
                });
                if (!response.ok) {
                    throw new Error("Failed to fetch player details");
                }
                const player = await response.json();
                setPlayerData({
                    name: player.name,
                    departmentYear: player.year,
                    position: player.position,
                    image: player.image, // Existing image URL
                });
                setPreview(player.image ? player.image : null); // Set preview to existing image
            } catch (error) {
                console.error("Error fetching player details:", error);
            }
        };
        fetchPlayer();
    }, [id]);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPlayerData({ ...playerData, image: file }); // Update image in playerData
            setPreview(URL.createObjectURL(file)); // Show new image preview
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setPlayerData({ ...playerData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();

        // If the image is a file (newly uploaded), append the file
        if (playerData.image instanceof File) {
            formData.append("image", playerData.image);
        } else if (playerData.image) {
            // Append existing image URL as string if not changed
            formData.append("image", playerData.image);
        } else {
            formData.append("image", ""); // Indicate no image
        }

        formData.append("name", playerData.name);
        formData.append("year", playerData.departmentYear);
        formData.append("position", playerData.position);

        try {
            const response = await fetch(`http://localhost:5050/players/${id}`, {
                method: "PUT",
                body: formData, // Send the FormData
            });

            if (response.ok) {
                alert("Player updated successfully!");
                navigate("/staffPlayers", { replace: true }); // Navigate back to the players list
            } else {
                const result = await response.json();
                console.error("Failed to update player:", result.message);
                alert(`Error: ${result.message}`);
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Failed to update player.");
        }
    };

    return (
        <div style={{ fontFamily: "Arial, sans-serif", backgroundColor: "#fff", minHeight: "100vh" }}>
            {/* Header */}
            <header
                style={{
                    backgroundColor: "black",
                    padding: "10px 40px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    height: "100px",
                    color: "white",
                    position: "fixed",
                    top: "0",
                    left: "0",
                    right: "0",
                    zIndex: "1000",
                }}
            >
                <img src={logo} alt="BounceHub Logo" style={{ height: "240px" }} />
                <nav style={{ display: "flex", gap: "30px" }}>
                    <a href="/home" style={{ color: "white", textDecoration: "none", fontSize: "26px" }}>Home</a>
                    <a href="/logout" style={{ color: "white", textDecoration: "none", fontSize: "26px" }}>Logout</a>
                    <a href="/contact" style={{ color: "white", textDecoration: "none", fontSize: "26px" }}>Contact</a>
                </nav>
            </header>

            {/* Form */}
            <main style={{ padding: "20px 40px", marginTop: "120px" }}>
                <h1 style={{ fontSize: "2rem" }}>Edit Player</h1>
                <form onSubmit={handleSubmit} style={{ display: "flex", gap: "30px", alignItems: "flex-start" }}>
                    {/* Image Upload */}
                    <div style={{ width: "300px", height: "300px", position: "relative", backgroundColor: "#E0E0E0", borderRadius: "10px" }}>
                        {preview ? (
                            <>
                                <img
                                    src={preview}
                                    alt="Preview"
                                    style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px" }}
                                />
                                <label
                                    htmlFor="imageUpload"
                                    style={{
                                        position: "absolute",
                                        bottom: "10px",
                                        right: "10px",
                                        backgroundColor: "#FF8778",
                                        color: "white",
                                        borderRadius: "50%",
                                        padding: "10px",
                                        cursor: "pointer",
                                    }}
                                >
                                    <img src={editIcon} alt="Edit" style={{ width: "20px" }} />
                                </label>
                                <input
                                    id="imageUpload"
                                    type="file"
                                    accept="image/*"
                                    style={{ display: "none" }}
                                    onChange={handleImageUpload}
                                />
                            </>
                        ) : (
                            <label style={{ cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center" }}>
                                <span style={{ fontWeight: "bold", color: "#2C3E50", fontSize: "16px" }}>Select Photos</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    style={{ display: "none" }}
                                    onChange={handleImageUpload}
                                />
                                <p style={{ marginTop: "5px", color: "#7F8C8D", fontSize: "14px" }}>or drag the photo here</p>
                            </label>
                        )}
                    </div>

                    {/* Input Fields */}
                    <div style={{ flex: "1" }}>
                        <label style={{ display: "block", margin: "10px 0 5px", fontWeight: "bold", color: "#2C3E50" }}>Player Name</label>
                        <input
                            type="text"
                            name="name"
                            value={playerData.name}
                            onChange={handleChange}
                            style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
                        />

                        <label style={{ display: "block", margin: "10px 0 5px", fontWeight: "bold", color: "#2C3E50" }}>Department & Year</label>
                        <input
                            type="text"
                            name="departmentYear"
                            value={playerData.departmentYear}
                            onChange={handleChange}
                            style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
                        />

                        <label style={{ display: "block", margin: "10px 0 5px", fontWeight: "bold", color: "#2C3E50" }}>Position</label>
                        <input
                            type="text"
                            name="position"
                            value={playerData.position}
                            onChange={handleChange}
                            style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
                        />

                        <button
                            type="submit"
                            style={{
                                padding: "10px 20px",
                                fontSize: "16px",
                                backgroundColor: "#FF8778",
                                color: "black",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer",
                            }}
                        >
                            Update Player
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}

export default EditPlayer;
