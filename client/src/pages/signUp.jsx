import React, { useState } from 'react';
import logo from '../assets/logo.png';
import google from '../assets/google.png';
import signup from '../assets/signup.jpg';
import { useNavigate } from 'react-router-dom';

function SignUp() {
    const [identity, setIdentity] = useState(''); // State for selected identity
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        staffID: '',
        studentID: '',
        password: '',
    });
    const [message, setMessage] = useState('');
    const [showCaptchaModal, setShowCaptchaModal] = useState(false); // State for modal visibility
    const [captchaValue, setCaptchaValue] = useState(''); // Store generated captcha
    const [captchaPreview, setCaptchaPreview] = useState(''); // Store CAPTCHA preview HTML
    const [inputCaptcha, setInputCaptcha] = useState(''); // User input for captcha
    const navigate = useNavigate(); // To navigate to the sign-in page

    // Function to handle navigation to PublicHome
    const handlePublicClick = () => {
        navigate('/public'); // Navigate to the PublicHome page
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const generateCaptcha = () => {
        let value = btoa(Math.random() * 1000000000);
        value = value.substr(0, 5 + Math.random() * 5);
        setCaptchaValue(value);
        setCaptchaPreview(generateCaptchaPreview(value)); // Generate preview when value is set
    };

    const generateCaptchaPreview = (captchaValue) => {
        const fonts = ["cursive", "sans-serif", "serif", "monospace"];
        return captchaValue.split("").map((char) => {
            const rotate = -20 + Math.trunc(Math.random() * 30); // Random rotation
            const font = Math.trunc(Math.random() * fonts.length);
            return (
                <span
                    key={Math.random()}
                    style={{
                        transform: `rotate(${rotate}deg)`,
                        fontFamily: fonts[font],
                    }}
                >
                    {char}
                </span>
            );
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!identity) {
            setMessage('Error: Please select an identity.');
            return;
        }

        if (identity === 'Student' && !formData.studentID) {
            setMessage('Error: Student ID is required.');
            return;
        }

        const dataToSend = {
            identity,
            name: formData.name,
            email: formData.email,
            staffID: identity === 'Staff' ? formData.staffID : '',
            studentID: identity === 'Student' ? formData.studentID : '',
            password: formData.password,
        };

        // Open the CAPTCHA modal
        setShowCaptchaModal(true);
        generateCaptcha(); // Generate the CAPTCHA when the modal is shown
    };

    const handleCaptchaSubmit = () => {
        if (inputCaptcha === captchaValue) {
            // Proceed with sign-up submission after CAPTCHA is correct
            submitSignUpForm();
        } else {
            alert('Invalid CAPTCHA, please try again.');
        }
    };

    const submitSignUpForm = async () => {
        try {
            const response = await fetch('http://localhost:5050/players/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    identity,
                    name: formData.name,
                    email: formData.email,
                    staffID: identity === 'Staff' ? formData.staffID : '',
                    studentID: identity === 'Student' ? formData.studentID : '',
                    password: formData.password,
                }),
            });

            const result = await response.json();
            if (response.ok) {
                setMessage(`Success: ${result.message}`);
                setTimeout(() => {
                    navigate('/signIn'); // Redirect to sign-in page
                }, 1000); // Delay for user feedback
            } else {
                setMessage(`Error: ${result.message}`);
            }
        } catch (error) {
            console.error('Error:', error);
            setMessage('Error: Failed to connect to the server.');
        }
    };

    const googleLoginUrl = `https://myaccount.google.com/`;

    // Close CAPTCHA modal function
    const closeCaptchaModal = () => {
        setShowCaptchaModal(false);
    };

    return (
        <div style={{ display: 'flex', height: '100vh', fontFamily: 'Arial, sans-serif' }}>
            {/* Left Section: Form */}
            <div
                style={{
                    flex: '1',
                    padding: '40px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                    position: 'relative',
                }}
            >
                {/* Logo Section */}
                <div style={{ position: 'fixed', top: '0', left: '0' }}>
                    <img
                        src={logo}
                        alt="BounceHub Logo"
                        style={{
                            width: '500px',
                            height: '250px',
                            transform: 'translate(-10%, -20%)',
                        }}
                    />
                </div>

                {/* Content Section */}
                <div style={{ maxWidth: '400px', width: '100%', margin: '0 auto', marginTop: '100px' }}>
                    <h1 style={{ textAlign: 'center' }}>Create your account</h1>
                    <p style={{ textAlign: 'center', marginBottom: '10px' }}>Select your identity,</p>

                    {/* Identity Selection */}
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                        <button
                            type="button"
                            onClick={() => setIdentity('Staff')}
                            style={{
                                flex: '1',
                                padding: '10px',
                                border: identity === 'Staff' ? '2px solid #FF8778' : '2px solid black',
                                borderRadius: '5px',
                                cursor: 'pointer',
                                backgroundColor: identity === 'Staff' ? '#FF8778' : 'white',
                                color: identity === 'Staff' ? 'white' : 'black',
                                fontSize: '1rem',
                                fontWeight: 'bold',
                            }}
                        >
                            Staff
                        </button>
                        <button
                            type="button"
                            onClick={() => setIdentity('Student')}
                            style={{
                                flex: '1',
                                padding: '10px',
                                border: identity === 'Student' ? '2px solid #FF8778' : '2px solid black',
                                borderRadius: '5px',
                                cursor: 'pointer',
                                backgroundColor: identity === 'Student' ? '#FF8778' : 'white',
                                color: identity === 'Student' ? 'white' : 'black',
                                fontSize: '1rem',
                                fontWeight: 'bold',
                            }}
                        >
                            Student
                        </button>
                        <button
                            type="button"
                            onClick={handlePublicClick} // Handle Public button click
                            style={{
                                flex: '1',
                                padding: '10px',
                                border: identity === 'Public' ? '2px solid #FF8778' : '2px solid black',
                                borderRadius: '5px',
                                cursor: 'pointer',
                                backgroundColor: identity === 'Public' ? '#FF8778' : 'white',
                                color: identity === 'Public' ? 'white' : 'black',
                                fontSize: '1rem',
                                fontWeight: 'bold',
                            }}
                        >
                            Public
                        </button>
                    </div>

                    {/* Google Login */}
                    <a
                        href={googleLoginUrl}
                        style={{
                            width: '100%',
                            padding: '10px',
                            border: '1px solid black',
                            borderRadius: '15px',
                            backgroundColor: 'white',
                            cursor: 'pointer',
                            marginBottom: '20px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            textDecoration: 'none',
                            color: 'black',
                        }}
                    >
                        <img src={google} alt="Google Logo" style={{ width: '20px', marginRight: '10px' }} />
                        Continue with Google
                    </a>

                    <p style={{ textAlign: 'center', margin: '10px 0' }}>Or</p>

                    {/* Form */}
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <input
                            type="text"
                            name="name"
                            placeholder="Name*"
                            value={formData.name}
                            onChange={handleChange}
                            style={inputStyle}
                        />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email*"
                            value={formData.email}
                            onChange={handleChange}
                            style={inputStyle}
                        />
                        {identity === 'Staff' && (
                            <input
                                type="text"
                                name="staffID"
                                placeholder="Staff ID*"
                                value={formData.staffID}
                                onChange={handleChange}
                                style={inputStyle}
                            />
                        )}
                        {identity === 'Student' && (
                            <input
                                type="text"
                                name="studentID"
                                placeholder="Student ID* (Assigned by Admin)"
                                value={formData.studentID}
                                onChange={handleChange}
                                style={inputStyle}
                            />
                        )}
                        <input
                            type="password"
                            name="password"
                            placeholder="Password*"
                            value={formData.password}
                            onChange={handleChange}
                            style={inputStyle}
                        />
                        <button type="submit" style={submitButtonStyle}>
                            Sign Up
                        </button>
                    </form>
                    {message && <p style={{ marginTop: '10px', textAlign: 'center', color: 'red' }}>{message}</p>}
                    {/* Sign In Link */}
                    <p style={{ textAlign: 'center', marginTop: '15px' }}>
                        Already have an account?{' '}
                        <span
                            onClick={() => navigate('/signIn')}
                            style={{ color: '#FF8778', cursor: 'pointer', textDecoration: 'underline' }}
                        >
                            Sign In
                        </span>
                    </p>
                </div>
            </div>

            {/* Right Section: Image */}
            <div style={{ flex: '1', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                <img
                    src={signup}
                    alt="Basketball Player"
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                    }}
                />
            </div>

            {/* CAPTCHA Modal */}
            {showCaptchaModal && (
                <div
                    style={{
                        position: 'fixed',
                        top: '0',
                        left: '0',
                        width: '100%',
                        height: '100%',
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                >
                    <div
                        style={{
                            backgroundColor: 'white',
                            padding: '20px',
                            borderRadius: '10px',
                            textAlign: 'center',
                            width: '300px',
                            position: 'relative',
                        }}
                    >
                        {/* Close Icon */}
                        <button
                            onClick={closeCaptchaModal}
                            style={{
                                position: 'absolute',
                                top: '10px',
                                right: '10px',
                                background: 'none',
                                border: 'none',
                                fontSize: '20px',
                                cursor: 'pointer',
                            }}
                        >
                            ✖
                        </button>
                        <h3>Captcha</h3>
                        <div className="captcha" style={{ marginBottom: '10px' }}>
                            <div className="preview" style={{ fontSize: '24px' }}>
                                {captchaPreview}
                            </div>
                            <button
                                type="button"
                                className="captcha-refresh"
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    marginTop: '10px',
                                    color: '#FF8778',
                                    fontWeight: 'bold',
                                }}
                                onClick={generateCaptcha}
                            >
                                Refresh CAPTCHA
                            </button>
                        </div>
                        <input
                            type="text"
                            value={inputCaptcha}
                            onChange={(e) => setInputCaptcha(e.target.value)}
                            placeholder="Enter CAPTCHA"
                            style={{
                                padding: '10px',
                                borderRadius: '10px',
                                border: '1px solid #ccc',
                                marginTop: '10px',
                                width: '100%',
                            }}
                        />
                        <button
                            type="button"
                            onClick={handleCaptchaSubmit}
                            style={{
                                padding: '10px',
                                backgroundColor: '#FF8778',
                                color: 'white',
                                border: 'none',
                                borderRadius: '25px',
                                cursor: 'pointer',
                                marginTop: '10px',
                            }}
                        >
                            Submit
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// Styles
const inputStyle = {
    padding: '10px',
    borderRadius: '15px',
    border: '1px solid #ccc',
};

const submitButtonStyle = {
    padding: '10px',
    backgroundColor: '#FF8778',
    color: 'white',
    border: 'none',
    borderRadius: '25px',
    cursor: 'pointer',
    fontSize: '1rem',
};

export default SignUp;
