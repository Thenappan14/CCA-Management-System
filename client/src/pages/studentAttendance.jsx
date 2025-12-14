import React, { useState, useEffect } from 'react';
import logo from '../assets/logo.png';

function AttendanceRecords() {
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [userAttendancePercentage, setUserAttendancePercentage] = useState(0); // New state to hold the overall attendance percentage

    useEffect(() => {
        const storedUserId = localStorage.getItem('userId');
        const token = localStorage.getItem('token'); // Retrieve token from localStorage
        console.log('Stored User ID:', storedUserId);

        if (!storedUserId || !token) {
            console.error('No user ID or token found in local storage.');
            setError('You are not authorized to view this page. Please log in.');
            setLoading(false);
            return;
        }

        const fetchAttendance = async () => {
            try {
                const response = await fetch(`http://localhost:5050/players/attendance/getattendance/${storedUserId}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`, // Pass the token in the header
                    },
                });

                if (response.ok) {
                    const result = await response.json();
                    setAttendanceRecords(result.attendance);

                    // Calculate the overall attendance percentage
                    const totalSessions = result.attendance.length;
                    const attendedSessions = result.attendance.filter(record =>
                        record.attendance.some(player => player.present)  // If any player was present in the session
                    ).length;
                    const percentage = (attendedSessions / totalSessions) * 100;
                    setUserAttendancePercentage(percentage.toFixed(2));
                } else {
                    const errorResult = await response.json();
                    console.error('Failed to fetch attendance:', errorResult.message);
                    setError(errorResult.message || 'Failed to fetch attendance records.');
                }
            } catch (err) {
                console.error('Error fetching attendance:', err);
                setError('Failed to connect to the server.');
            } finally {
                setLoading(false);
            }
        };

        fetchAttendance();
    }, []);

    if (loading) return <p>Loading attendance records...</p>;
    if (error) return <p style={{ color: 'red' }}>{error}</p>;

    return (
        <div style={{ paddingTop: '120px', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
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

            {/* Static Section */}
            <h2 style={{ marginBottom: '20px' }}>Attendance Records</h2>
            <div style={{ marginBottom: '20px' }}>
                <p>
                    <strong>Academic Year:</strong> Current Year
                </p>
                <p>
                    <strong>Division:</strong> All Divisions
                </p>
            </div>

            {/* Overall Attendance Percentage */}
            <div style={{ marginBottom: '20px' }}>
                <h3 style={{ marginBottom: '10px' }}>Overall Attendance Percentage: {userAttendancePercentage}%</h3>
            </div>

            {/* Attendance Records Table */}
            <div style={{ marginBottom: '20px' }}>
                <h3 style={{ marginBottom: '10px' }}>Attendance Records</h3>
                <table
                    style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        border: '1px solid #ddd',
                        textAlign: 'left',
                    }}
                >
                    <thead>
                        <tr>
                            <th style={{ border: '1px solid #ddd', padding: '8px' }}>Event Name</th>
                            <th style={{ border: '1px solid #ddd', padding: '8px' }}>Date</th>
                            <th style={{ border: '1px solid #ddd', padding: '8px' }}>Present</th> {/* Modified column */}
                        </tr>
                    </thead>
                    <tbody>
                        {attendanceRecords.length > 0 ? (
                            attendanceRecords.map((record) => {
                                const totalPlayers = record.attendance.length;
                                const presentPlayers = record.attendance.filter((player) => player.present).length;

                                return (
                                    <tr key={record._id}>
                                        <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                                            {record.activityDescription}
                                        </td>
                                        <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                                            {new Date(record.activityDate).toLocaleDateString()}
                                        </td>
                                        <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                                            {presentPlayers === totalPlayers ? "Yes" : "No"} {/* Shows if the user was present or not */}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td
                                    colSpan="3"
                                    style={{
                                        border: '1px solid #ddd',
                                        padding: '8px',
                                        textAlign: 'center',
                                    }}
                                >
                                    No attendance records available.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AttendanceRecords;
