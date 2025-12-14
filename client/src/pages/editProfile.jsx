import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

function EditUserProfile() {
    const [userDetails, setUserDetails] = useState({
        name: "",
        email: "",
        password: "",
        staffStudentID: "",
        identity: "Student", // Fixed to 'Student' since it's not editable
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const storedUserId = localStorage.getItem("userId");
        if (!storedUserId) {
            setError("User ID not found. Please log in again.");
            setLoading(false);
            return;
        }

        const fetchUserDetails = async () => {
            const token = localStorage.getItem('token'); // Get the token from localStorage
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
                    setUserDetails(result.user);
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
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setUserDetails((prevDetails) => ({
            ...prevDetails,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        console.log("Submitting Data:", userDetails);
        const token = localStorage.getItem('token'); // Get the token from localStorage

        try {
            const response = await fetch(`http://localhost:5050/players/userinfo/${userDetails._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`, // Pass the token in the header
                },
                body: JSON.stringify({
                    name: userDetails.name,
                    email: userDetails.email,
                    password: userDetails.password,
                    staffStudentID: userDetails.staffStudentID,
                    identity: userDetails.identity, // Identity remains as Student
                })
            });

            if (response.ok) {
                setSuccess("User details updated successfully!");
                setError("");

                const data = await response.json();
                if (data.requiresReLogin) {
                    // Notify the user and redirect to login page
                    alert("Your Student/Staff ID has been updated. Please log in again.");
                    localStorage.removeItem("userId"); // Clear stored user ID
                    navigate("/signIn"); // Redirect to login page
                }

            } else {
                const result = await response.json();
                console.error("Error Response:", result);
                setError(result.message || "Failed to update user details.");
            }
        } catch (err) {
            console.error("Error updating user details:", err);
            setError("Failed to connect to the server.");
        }
    };

    if (loading) {
        return <p style={{ textAlign: "center" }}>Loading...</p>;
    }

    return (
        <div style={{ fontFamily: "Arial, sans-serif", padding: "20px" }}>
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
                {/* Logo */}
                <img
                    src={logo}
                    alt="BounceHub Logo"
                    style={{
                        height: "240px",
                    }}
                />

                {/* Navigation */}
                <nav style={{ display: "flex", gap: "30px" }}>
                    <a
                        href="/studentHome"
                        style={{
                            color: "#FF8778",
                            textDecoration: "none",
                            fontSize: "26px",
                            alignSelf: "center",
                            fontWeight: "bold",
                        }}
                    >
                        Home
                    </a>
                    <a
                        href="/signIn"
                        style={{
                            color: "white",
                            textDecoration: "none",
                            fontSize: "26px",
                            alignSelf: "center",
                        }}
                    >
                        Logout
                    </a>
                    <a
                        href="/contact"
                        style={{
                            color: "white",
                            textDecoration: "none",
                            fontSize: "26px",
                            alignSelf: "center",
                        }}
                    >
                        Contact
                    </a>
                </nav>
            </header>

            <main style={{ marginTop: "120px", padding: "20px" }}>
                <h1>Edit Profile</h1>
                {success && <p style={{ color: "green" }}>{success}</p>}
                {error && <p style={{ color: "red" }}>{error}</p>}
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    <div>
                        <strong>Name:</strong>
                        <input
                            type="text"
                            name="name"
                            value={userDetails.name}
                            onChange={handleChange}
                            style={{ width: "100%", padding: "5px", border: "none", borderBottom: "1px solid black" }}
                        />
                    </div>
                    <div>
                        <strong>Email:</strong>
                        <input
                            type="email"
                            name="email"
                            value={userDetails.email}
                            onChange={handleChange}
                            style={{ width: "100%", padding: "5px", border: "none", borderBottom: "1px solid black" }}
                        />
                    </div>
                    <div>
                        <strong>Password:</strong>
                        <input
                            type="password"
                            name="password"
                            value={userDetails.password}
                            onChange={handleChange}
                            style={{ width: "100%", padding: "5px", border: "none", borderBottom: "1px solid black" }}
                        />
                    </div>
                    <div>
                        <strong>Student/Staff ID:</strong>
                        <input
                            type="text"
                            name="staffStudentID"
                            value={userDetails.staffStudentID}
                            onChange={handleChange} // Allow editing of the ID
                            style={{ width: "100%", padding: "5px", border: "none", borderBottom: "1px solid black" }}
                        />
                    </div>
                    <div>
                        <strong>Identity:</strong>
                        <input
                            type="text"
                            name="identity"
                            value={userDetails.identity}
                            readOnly
                            style={{ width: "100%", padding: "5px", border: "none", borderBottom: "1px solid black" }}
                        />
                    </div>
                    <button
                        type="submit"
                        style={{
                            padding: "10px 20px",
                            backgroundColor: "#FF8778",
                            border: "none",
                            color: "white",
                            cursor: "pointer",
                            borderRadius: "5px",
                            marginTop: "20px",
                        }}
                    >
                        Save Changes
                    </button>
                </form>
            </main>
        </div>
    );
}

export default EditUserProfile;
