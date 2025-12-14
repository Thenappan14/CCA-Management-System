import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import google from '../assets/google.png';
import playerImage from '../assets/signin.jpg';

function SignIn() {
    const [identity, setIdentity] = useState(''); // Store selected identity
    const [formData, setFormData] = useState({
        id: '',
        password: '',
    });
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Ensure identity is selected
        if (!identity) {
            setMessage('Error: Please select your identity.');
            return;
        }

        // Ensure required ID field is filled
        if ((identity === 'Student' && !formData.id) || (identity === 'Staff' && !formData.id)) {
            setMessage(`Error: ${identity} ID is required.`);
            return;
        }

        const dataToSend = {
            identity, // Use the selected identity
            staffStudentID: formData.id, // Pass the entered ID (Student ID or Staff ID)
            password: formData.password, // Pass the entered password
        };

        try {
            const response = await fetch('http://localhost:5050/players/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dataToSend),
            });

            const result = await response.json();

            if (!response.ok) {
                setMessage(`Error: ${result.message}`);
                return;
            }

            // Successful login
            setMessage(`Success: ${result.message}`);
            console.log('User Details:', result.user);

            // Save JWT token, user ID, identity, and role to localStorage for session management
            localStorage.setItem('token', result.token);  // Save the JWT token
            localStorage.setItem('userId', result.user.staffStudentID);
            localStorage.setItem('userIdentity', result.user.identity);
            localStorage.setItem('userIdentity', result.user.identity);  // Save user role (identity)

            // Navigate based on identity
            if (result.user.identity === 'Student') {
                navigate('/studentHome', { state: { userId: result.user.staffStudentID } });
            } else if (result.user.identity === 'Staff') {
                navigate('/staffHome', { state: { userId: result.user.staffStudentID } });
            }
        } catch (error) {
            console.error('Error:', error);
            setMessage('Error: Failed to connect to the server.');
        }
    };

    return (
        <div style={{ display: 'flex', height: '100vh', fontFamily: 'Arial, sans-serif' }}>
            {/* Left Section: Image */}
            <div style={{ flex: '1', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <img
                    src={playerImage}
                    alt="Basketball Player"
                    style={{ maxWidth: '100%', height: 'auto' }}
                />
            </div>

            {/* Right Section: Sign In Form */}
            <div
                style={{
                    flex: '1',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: '20px',
                    boxSizing: 'border-box',
                }}
            >
                <div style={{ maxWidth: '400px', width: '100%' }}>

                    {/* Title */}
                    <h1 style={{ fontSize: '2rem', marginBottom: '20px', textAlign: 'center' }}>
                        Welcome to BounceHub
                    </h1>

                    {/* Identity Selection */}
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                        <button
                            onClick={() => setIdentity('Staff')}
                            style={{
                                flex: '1',
                                padding: '10px',
                                border: identity === 'Staff' ? '2px solid #FF8778' : '2px solid black',
                                borderRadius: '5px',
                                cursor: 'pointer',
                                backgroundColor: identity === 'Staff' ? '#FF8778' : 'white',
                                color: identity === 'Staff' ? 'white' : 'black',
                            }}
                        >
                            Staff
                        </button>
                        {console.log(identity)}
                        <button
                            onClick={() => setIdentity('Student')}
                            style={{
                                flex: '1',
                                padding: '10px',
                                border: identity === 'Student' ? '2px solid #FF8778' : '2px solid black',
                                borderRadius: '5px',
                                cursor: 'pointer',
                                backgroundColor: identity === 'Student' ? '#FF8778' : 'white',
                                color: identity === 'Student' ? 'white' : 'black',
                            }}
                        >
                            Student
                        </button>
                    </div>

                    {/* Sign In Form */}
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {/* Input for ID */}
                        <label style={labelStyle}>
                            {identity === 'Student' ? 'Student ID' : 'Staff ID'}
                            <span style={{ color: 'red' }}>*</span>
                        </label>
                        <input
                            type="text"
                            name="id"
                            placeholder={`Enter your ${identity === 'Student' ? 'Student ID' : 'Staff ID'}`}
                            value={formData.id}
                            onChange={handleChange}
                            style={inputStyle}
                            required
                            disabled={!identity} // Disable the input if no identity is selected
                        />

                        {/* Input for Password */}
                        <label style={labelStyle}>
                            Password<span style={{ color: 'red' }}>*</span>
                        </label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            style={inputStyle}
                            required
                            disabled={!identity} // Disable the input if no identity is selected
                        />

                        {/* Submit Button */}
                        <button
                            type="submit"
                            style={submitButtonStyle}
                            disabled={!identity} // Disable the button if no identity is selected
                        >
                            Log in
                        </button>
                    </form>

                    {/* Or Divider */}
                    <div style={{ textAlign: 'center', margin: '20px 0' }}>
                        <hr style={dividerStyle} />
                        <span style={{ color: '#aaa', backgroundColor: '#fff', padding: '0 10px' }}>Or</span>
                        <hr style={dividerStyle} />
                    </div>

                    {/* Google Login */}
                    <button style={googleButtonStyle}>
                        <img src={google} alt="Google Logo" style={{ width: '20px', marginRight: '10px' }} />
                        Login with Google
                    </button>

                    {/* Sign Up Link */}
                    <p style={{ textAlign: 'center', marginTop: '20px' }}>
                        Don't have an account?{' '}
                        <a href="/signup" style={{ color: '#007BFF', textDecoration: 'none' }}>
                            Sign Up
                        </a>
                    </p>

                    {/* Error/Message Display */}
                    {message && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{message}</p>}
                </div>
            </div>
        </div>
    );
}

// Styles
const labelStyle = {
    display: 'block',
    marginBottom: '5px',
    color: '#333',
};

const inputStyle = {
    width: '100%',
    padding: '10px',
    borderRadius: '5px',
    border: '1px solid #ccc',
    boxSizing: 'border-box',
};

const submitButtonStyle = {
    padding: '10px',
    backgroundColor: 'black',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '1rem',
    width: '100%',
};

const googleButtonStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '5px',
    backgroundColor: 'white',
    color: 'black',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
};

const dividerStyle = {
    border: 'none',
    borderTop: '1px solid #ccc',
};

export default SignIn;
