import React, { useState } from "react";
import logo from "../assets/logo.png";

function AddPlayer() {
    const [playerData, setPlayerData] = useState({
        name: "",
        departmentYear: "",
        position: "",
        image: null,
    });

    const [progress, setProgress] = useState({
        step1: false,
        step2: false,
        step3: false,
        step4: false,
    });

    const [preview, setPreview] = useState(null);

    // Handle Image Upload
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPlayerData({ ...playerData, image: file });
            setPreview(URL.createObjectURL(file));
            setProgress({ ...progress, step1: true });
        } else {
            setPlayerData({ ...playerData, image: null });
            setProgress({ ...progress, step1: false });
        }
    };

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setPlayerData({ ...playerData, [name]: value });

        // Update progress dynamically
        if (name === "name") {
            setProgress({ ...progress, step2: value.trim() !== "" });
        }
        if (name === "departmentYear") {
            setProgress({ ...progress, step3: value.trim() !== "" });
        }
        if (name === "position") {
            setProgress({ ...progress, step4: value.trim() !== "" });
        }
    };

    // Handle Form Submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append("image", playerData.image); // Append the image file
        formData.append("name", playerData.name);
        formData.append("year", playerData.departmentYear);
        formData.append("position", playerData.position);

        try {
            const response = await fetch("http://localhost:5050/players", {
                method: "POST",
                body: formData, // Send formData
            });

            const result = await response.json();
            console.log("Server Response:", result);

            if (response.ok) {
                alert("Player added successfully!");
                // Reset form
                setPlayerData({
                    name: "",
                    departmentYear: "",
                    position: "",
                    image: null,
                });
                setPreview(null);
            } else {
                alert(`Error: ${result.message}`);
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Failed to add player.");
        }
    };

    return (
        <div style={{ fontFamily: "Arial, sans-serif", backgroundColor: "#fff", minHeight: "100vh" }}>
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

            {/* Steps Wrapper */}
            <div style={wrapperStyle}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <StepIndicator step={1} completed={progress.step1} />
                    <Bar completed={progress.step1} />
                    <StepIndicator step={2} completed={progress.step2} />
                    <Bar completed={progress.step2} />
                    <StepIndicator step={3} completed={progress.step3} />
                    <Bar completed={progress.step3} />
                    <StepIndicator step={4} completed={progress.step4} />
                </div>
            </div>

            {/* Form */}
            <main style={{ padding: "20px 40px" }}>
                <h1 style={{ fontSize: "2rem" }}>Add Player</h1>
                <form onSubmit={handleSubmit} style={{ display: "flex", gap: "30px", alignItems: "flex-start" }}>
                    {/* Image Upload */}
                    <div style={imageUploadStyle}>
                        {preview ? (
                            <img
                                src={preview}
                                alt="Preview"
                                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px" }}
                            />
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
                        <label style={labelStyle}>Player Name</label>
                        <input
                            type="text"
                            name="name"
                            placeholder="Give player name"
                            value={playerData.name}
                            onChange={handleChange}
                            style={inputStyle}
                        />

                        <label style={labelStyle}>Department & Year</label>
                        <input
                            type="text"
                            name="departmentYear"
                            placeholder="Enter player department & year of study"
                            value={playerData.departmentYear}
                            onChange={handleChange}
                            style={inputStyle}
                        />

                        <label style={labelStyle}>Position</label>
                        <input
                            type="text"
                            name="position"
                            placeholder="Enter player position"
                            value={playerData.position}
                            onChange={handleChange}
                            style={inputStyle}
                        />

                        <button type="submit" style={submitButtonStyle}>
                            Add Player
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}

// Step Indicator
const StepIndicator = ({ step, completed }) => (
    <div
        style={{
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            backgroundColor: completed ? "#2C3E50" : "#FFF",
            border: "2px solid #2C3E50",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: completed ? "#FFF" : "#2C3E50",
            fontWeight: "bold",
            fontSize: "16px",
        }}
    >
        {step}
    </div>
);

// Bar Component
const Bar = ({ completed }) => (
    <div
        style={{
            width: "100px", // Adjust bar width
            height: "4px",
            backgroundColor: completed ? "#2C3E50" : "#E0E0E0",
        }}
    />
);

// Styles
const wrapperStyle = {
    maxWidth: "600px", // Stepper container width
    margin: "0 auto",
    paddingTop: "140px",
};

const headerStyle = {
    backgroundColor: "black",
    padding: "10px 40px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    height: "100px",
    color: "white",
};

const navStyle = { display: "flex", gap: "30px" };

const navLinkStyle = { color: "white", textDecoration: "none", fontSize: "26px" };

const imageUploadStyle = {
    width: "300px",
    height: "300px",
    backgroundColor: "#E0E0E0",
    border: "2px dashed #BDC3C7",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "10px",
    textAlign: "center",
};

const labelStyle = { display: "block", margin: "10px 0 5px", fontWeight: "bold", color: "#2C3E50" };

const inputStyle = {
    width: "100%",
    padding: "10px",
    border: "1px solid #BDC3C7",
    borderRadius: "5px",
    marginBottom: "15px",
    fontSize: "1rem",
};

const submitButtonStyle = {
    padding: "10px 20px",
    fontSize: "16px",
    backgroundColor: "#FF8778",
    color: "black",
    border: "none",
    cursor: "pointer",
    borderRadius: "5px",
};

export default AddPlayer;
