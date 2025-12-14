import React, { useState, useEffect } from "react";
import logo from '../assets/logo.png';

function Attendance() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [events, setEvents] = useState([]);
    const [selectedEventId, setSelectedEventId] = useState("");
    const [players, setPlayers] = useState([]);
    const [attendanceDetails, setAttendanceDetails] = useState({
        activityDescription: "",
        activityDate: "",
        attendance: [],
    });
    const [attendanceRecords, setAttendanceRecords] = useState([]);

    // Fetch events from the database
    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch("http://localhost:5050/players/events/getevents", {
                    headers: {
                        Authorization: `Bearer ${token}`, // Attach token in the Authorization header
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    setEvents(data);
                } else {
                    console.error("Failed to fetch events");
                }
            } catch (error) {
                console.error("Error fetching events:", error);
            }
        };
        fetchEvents();
    }, []);

    // Fetch attendance records from the database (if applicable)
    useEffect(() => {
        const fetchAttendanceRecords = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch("http://localhost:5050/players/attendance/getattendance", {
                    headers: {
                        Authorization: `Bearer ${token}`, // Attach token in the Authorization header
                    },
                });
                if (response.ok) {
                    const data = await response.json();
                    setAttendanceRecords(data);
                } else {
                    console.error("Failed to fetch attendance records");
                }
            } catch (error) {
                console.error("Error fetching attendance records:", error);
            }
        };
        fetchAttendanceRecords();
    }, []);

    const handleEventSelection = async (e) => {
        const eventId = e.target.value;
        setSelectedEventId(eventId);

        if (eventId) {
            // Fetch players from the database
            try {
                const token = localStorage.getItem("token");
                const response = await fetch("http://localhost:5050/players", {
                    headers: {
                        Authorization: `Bearer ${token}`, // Attach token in the Authorization header
                    },
                });
                if (response.ok) {
                    const data = await response.json();
                    setPlayers(data);
                    setAttendanceDetails((prevDetails) => ({
                        ...prevDetails,
                        attendance: data.map((player) => ({
                            playerId: player._id,
                            playerName: player.name,
                            present: false,
                        })),
                    }));
                } else {
                    console.error("Failed to fetch players");
                }
            } catch (error) {
                console.error("Error fetching players:", error);
            }
        }
    };

    const handleCheckboxChange = (playerId) => {
        setAttendanceDetails((prevDetails) => ({
            ...prevDetails,
            attendance: prevDetails.attendance.map((record) =>
                record.playerId === playerId
                    ? { ...record, present: !record.present }
                    : record
            ),
        }));
    };

    const handleSaveAttendance = async () => {
        if (!selectedEventId) {
            alert("Please select an event.");
            return;
        }

        // Ensure required fields are filled
        if (!attendanceDetails.activityDescription || !attendanceDetails.activityDate) {
            alert("Please provide a description and a date for the activity.");
            return;
        }

        const payload = {
            activityDescription: attendanceDetails.activityDescription.trim(),
            activityDate: attendanceDetails.activityDate,
            attendance: attendanceDetails.attendance.map((record) => ({
                playerId: record.playerId, // Ensure this is a valid ObjectId string
                playerName: record.playerName,
                present: record.present,
            })),
        };

        console.log("Payload Sent to Backend:", payload);

        try {
            const token = localStorage.getItem("token"); // Get token from localStorage
            const response = await fetch(
                `http://localhost:5050/players/events/${selectedEventId}/attendance`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`, // Attach token in the Authorization header
                    },
                    body: JSON.stringify(payload),
                }
            );

            if (response.ok) {
                alert("Attendance saved successfully!");
                setIsModalOpen(false);
            } else {
                const errorData = await response.json();
                console.error("Backend Error Response:", errorData);
                alert(`Failed to save attendance: ${errorData.message}`);
            }
        } catch (error) {
            console.error("Error saving attendance:", error);
            alert("An error occurred while saving attendance.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this attendance record?")) {
            try {
                const token = localStorage.getItem("token"); // Get token from localStorage
                const response = await fetch(
                    `http://localhost:5050/players/attendance/deleteattendance/${id}`,
                    {
                        method: "DELETE",
                        headers: {
                            Authorization: `Bearer ${token}`, // Attach token in the Authorization header
                        },
                    }
                );
                if (response.ok) {
                    alert("Attendance record deleted successfully!");
                    setAttendanceRecords((prev) => prev.filter((record) => record._id !== id));
                } else {
                    alert("Failed to delete attendance record.");
                }
            } catch (error) {
                alert("An error occurred while deleting attendance.");
            }
        }
    };

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editData, setEditData] = useState({
        id: "",
        activityDescription: "",
        activityDate: "",
        attendance: [],
    });
    const openEditModal = (record) => {
        setEditData({
            id: record._id,
            activityDescription: record.activityDescription,
            activityDate: record.activityDate,
            attendance: record.attendance,
        });
        setIsEditModalOpen(true);
    };

    const handleEditSave = async () => {
        try {
            const token = localStorage.getItem("token"); // Get token from localStorage
            const response = await fetch(
                `http://localhost:5050/players/attendance/${editData.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`, // Attach token in the Authorization header
                    },
                    body: JSON.stringify({
                        activityDescription: editData.activityDescription,
                        activityDate: editData.activityDate,
                        attendance: editData.attendance,
                    }),
                }
            );
            if (response.ok) {
                alert("Attendance record updated successfully!");
                setIsEditModalOpen(false);
                setAttendanceRecords((prev) =>
                    prev.map((record) =>
                        record._id === editData.id ? { ...record, ...editData } : record
                    )
                );
            } else {
                alert("Failed to update attendance record.");
            }
        } catch (error) {
            alert("An error occurred while updating attendance.");
        }
    };

    return (
        <div className="attendance-page" style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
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

            <main style={{ marginTop: "100px" }}>
                <h2 style={{ marginBottom: "20px" }}>Attendance</h2>

                {/* Academic Year and Division */}
                <div style={{ marginBottom: "20px" }}>
                    <p>
                        <strong>Acad Year:</strong> AY2022/2025 & AY2023/2026
                    </p>
                    <p>
                        <strong>Division:</strong> U22 & POLITE
                    </p>
                </div>

                {/* Attendance Records Table */}
                <div style={{ marginBottom: "20px" }}>
                    <h3 style={{ marginBottom: "10px" }}>Attendance Records</h3>
                    <table
                        style={{
                            width: "100%",
                            borderCollapse: "collapse",
                            border: "1px solid #ddd",
                            textAlign: "left",
                        }}
                    >
                        <thead>
                            <tr>
                                <th style={{ border: "1px solid #ddd", padding: "8px" }}>Event Name</th>
                                <th style={{ border: "1px solid #ddd", padding: "8px" }}>Date</th>
                                <th style={{ border: "1px solid #ddd", padding: "8px" }}>Percentage Present</th>
                                <th style={{ border: "1px solid #ddd", padding: "8px" }}>Absent Players</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attendanceRecords.length > 0 ? (
                                attendanceRecords.map((record) => {
                                    const totalPlayers = record.attendance.length;
                                    const presentPlayers = record.attendance.filter((player) => player.present).length;
                                    const absentPlayers = record.attendance
                                        .filter((player) => !player.present)
                                        .map((player) => player.playerName);

                                    const percentagePresent =
                                        totalPlayers > 0
                                            ? ((presentPlayers / totalPlayers) * 100).toFixed(2)
                                            : 0;

                                    return (
                                        <tr key={record._id}>
                                            <td style={{ border: "1px solid #ddd", padding: "8px" }}>
                                                {record.activityDescription}
                                            </td>
                                            <td style={{ border: "1px solid #ddd", padding: "8px" }}>
                                                {record.activityDate}
                                            </td>
                                            <td style={{ border: "1px solid #ddd", padding: "8px" }}>
                                                {percentagePresent}%
                                            </td>
                                            <td style={{ border: "1px solid #ddd", padding: "8px" }}>
                                                {absentPlayers.length > 0 ? absentPlayers.join(", ") : "None"}
                                            </td>
                                            <td style={{ border: "1px solid #ddd", padding: "8px" }}>
                                                <button
                                                    onClick={() => openEditModal(record)}
                                                    style={{
                                                        marginRight: "10px",
                                                        padding: "5px 10px",
                                                        backgroundColor: "#007bff",
                                                        color: "white",
                                                        border: "none",
                                                        borderRadius: "5px",
                                                        cursor: "pointer",
                                                    }}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(record._id)}
                                                    style={{
                                                        padding: "5px 10px",
                                                        backgroundColor: "#dc3545",
                                                        color: "white",
                                                        border: "none",
                                                        borderRadius: "5px",
                                                        cursor: "pointer",
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td
                                        colSpan="5"
                                        style={{
                                            border: "1px solid #ddd",
                                            padding: "8px",
                                            textAlign: "center",
                                        }}
                                    >
                                        No attendance records available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Take Attendance Button */}
                <button
                    onClick={() => setIsModalOpen(true)}
                    style={{
                        padding: "10px 20px",
                        fontSize: "16px",
                        backgroundColor: "#FF8778",
                        color: "white",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer",
                    }}
                >
                    Take Attendance
                </button>
            </main>

            {/* Modal */}
            {(isModalOpen || isEditModalOpen) && (
                <div
                    style={{
                        position: "fixed",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        backgroundColor: "white",
                        padding: "20px",
                        borderRadius: "10px",
                        boxShadow: "0 0 10px rgba(0, 0, 0, 0.3)",
                        zIndex: "3000",
                        width: "400px",
                    }}
                >
                    <h3>{isEditModalOpen ? "Edit Attendance" : "Take Attendance"}</h3>

                    {/* Description Field */}
                    <label>
                        Description:
                        <input
                            type="text"
                            value={isEditModalOpen ? editData.activityDescription : attendanceDetails.activityDescription}
                            onChange={(e) =>
                                isEditModalOpen
                                    ? setEditData((prev) => ({
                                        ...prev,
                                        activityDescription: e.target.value,
                                    }))
                                    : setAttendanceDetails((prev) => ({
                                        ...prev,
                                        activityDescription: e.target.value,
                                    }))
                            }
                            placeholder="Enter activity description"
                            style={{
                                margin: "10px 0",
                                padding: "5px",
                                width: "100%",
                                boxSizing: "border-box",
                            }}
                        />
                    </label>

                    {/* Date Field */}
                    <label>
                        Date:
                        <input
                            type="date"
                            value={isEditModalOpen ? editData.activityDate : attendanceDetails.activityDate}
                            onChange={(e) =>
                                isEditModalOpen
                                    ? setEditData((prev) => ({
                                        ...prev,
                                        activityDate: e.target.value,
                                    }))
                                    : setAttendanceDetails((prev) => ({
                                        ...prev,
                                        activityDate: e.target.value,
                                    }))
                            }
                            style={{
                                margin: "10px 0",
                                padding: "5px",
                                width: "100%",
                                boxSizing: "border-box",
                            }}
                        />
                    </label>

                    {/* Select Event - Only show for adding attendance */}
                    {!isEditModalOpen && (
                        <label>
                            Select Event:
                            <select
                                onChange={handleEventSelection}
                                value={selectedEventId}
                                style={{
                                    margin: "10px 0",
                                    padding: "5px",
                                    width: "100%",
                                }}
                            >
                                <option value="">-- Select an Event --</option>
                                {events.map((event) => (
                                    <option key={event._id} value={event._id}>
                                        {event.title}
                                    </option>
                                ))}
                            </select>
                        </label>
                    )}

                    {/* Players */}
                    {selectedEventId || isEditModalOpen ? (
                        <>
                            <h4>Players:</h4>
                            <div style={{ maxHeight: "200px", overflowY: "scroll" }}>
                                {(isEditModalOpen ? editData.attendance : attendanceDetails.attendance).map(
                                    (record) => (
                                        <div key={record.playerId}>
                                            <input
                                                type="checkbox"
                                                checked={record.present}
                                                onChange={() =>
                                                    isEditModalOpen
                                                        ? setEditData((prev) => ({
                                                            ...prev,
                                                            attendance: prev.attendance.map((r) =>
                                                                r.playerId === record.playerId
                                                                    ? { ...r, present: !r.present }
                                                                    : r
                                                            ),
                                                        }))
                                                        : setAttendanceDetails((prev) => ({
                                                            ...prev,
                                                            attendance: prev.attendance.map((r) =>
                                                                r.playerId === record.playerId
                                                                    ? { ...r, present: !r.present }
                                                                    : r
                                                            ),
                                                        }))
                                                }
                                            />
                                            {record.playerName}
                                        </div>
                                    )
                                )}
                            </div>
                        </>
                    ) : null}

                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
                        {/* Save Button */}
                        <button
                            onClick={isEditModalOpen ? handleEditSave : handleSaveAttendance}
                            style={{
                                padding: "10px 20px",
                                backgroundColor: "#4CAF50",
                                color: "white",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer",
                            }}
                        >
                            {isEditModalOpen ? "Save Changes" : "Save"}
                        </button>

                        {/* Cancel Button */}
                        <button
                            onClick={() => (isEditModalOpen ? setIsEditModalOpen(false) : setIsModalOpen(false))}
                            style={{
                                padding: "10px 20px",
                                backgroundColor: "#f44336",
                                color: "white",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer",
                            }}
                        >
                            Cancel
                        </button>

                        {/* Delete Button - Only show for editing attendance */}
                        {isEditModalOpen && (
                            <button
                                onClick={() => {
                                    handleDelete(editData.id);
                                    setIsEditModalOpen(false);
                                }}
                                style={{
                                    padding: "10px 20px",
                                    backgroundColor: "#dc3545",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "5px",
                                    cursor: "pointer",
                                }}
                            >
                                Delete
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Attendance;
