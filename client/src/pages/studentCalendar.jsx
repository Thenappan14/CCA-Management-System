import React, { useState, useEffect } from "react";
import Fullcalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import logo from "../assets/logo.png";

function StudentCalendar() {
    const [events, setEvents] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState(null); // State to store the clicked event

    // Fetch all events when the component mounts
    useEffect(() => {
        const fetchEvents = async () => {
            const token = localStorage.getItem('token'); // Get the token from localStorage
            if (!token) {
                alert("You are not authorized to view this page. Please log in.");
                navigate("/signIn");
                return;
            }

            try {
                const response = await fetch("http://localhost:5050/players/events/getevents", {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`, // Pass the token in the header
                    },
                });

                if (response.ok) {
                    const events = await response.json();
                    setEvents(events); // Save events locally
                } else {
                    console.error("Failed to fetch events");
                }
            } catch (error) {
                console.error("Error fetching events:", error);
            }
        };

        fetchEvents();
    }, []);

    // Render event content with improved visibility
    const renderEventContent = (info) => {
        const isPastEvent = new Date(info.event.end || info.event.start) < new Date();
        return (
            <div
                style={{
                    textDecoration: isPastEvent ? "line-through" : "none", // Strike-through for past events
                    color: isPastEvent ? "black" : "white", // Black text for past events, white for upcoming
                }}
            >
                {info.event.title}
            </div>
        );
    };

    const handleEventClick = (info) => {
        const clickedEvent = events.find((e) => e._id === info.event.id);
        if (clickedEvent) {
            setSelectedEvent(clickedEvent); // Store the clicked event details
        }
    };

    const closeModal = () => {
        setSelectedEvent(null); // Close the modal by clearing the selected event
    };

    return (
        <div className="student-calendar">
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

            {/* Calendar */}
            <main className="calendar-main" style={{ marginTop: "120px", padding: "20px" }}>
                <Fullcalendar
                    plugins={[dayGridPlugin, interactionPlugin]}
                    initialView={"dayGridMonth"}
                    headerToolbar={{
                        center: "title", // Only show the title
                    }}
                    events={events.map((event) => ({
                        id: event._id,
                        title: event.title,
                        start: event.start,
                        end: event.end,
                        allDay: false,
                        color: new Date(event.end || event.start) < new Date() ? "#d3d3d3" : "#007BFF", // Gray for past, blue for upcoming
                        textColor: new Date(event.end || event.start) < new Date() ? "black" : "white", // Adjust text color
                    }))}
                    height={"80vh"} // Adjust height for layout
                    eventClick={handleEventClick} // Set the click handler for events
                    eventContent={renderEventContent}
                    editable={false} // Disable event editing
                    selectable={false} // Disable date selection
                />
            </main>

            {/* Modal for Event Details */}
            {selectedEvent && (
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
                    }}
                >
                    <h3>Event Details</h3>
                    <p>
                        <strong>Title:</strong> {selectedEvent.title}
                    </p>
                    <p>
                        <strong>Description:</strong> {selectedEvent.description || "No description provided."}
                    </p>
                    <p>
                        <strong>Start:</strong> {new Date(selectedEvent.start).toLocaleString()}
                    </p>
                    <p>
                        <strong>End:</strong> {new Date(selectedEvent.end).toLocaleString()}
                    </p>
                    <button
                        onClick={closeModal}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: "#888888",
                            color: "white",
                            border: "none",
                            borderRadius: "5px",
                            cursor: "pointer",
                            marginTop: "10px",
                        }}
                    >
                        Close
                    </button>
                </div>
            )}
        </div>
    );
}

export default StudentCalendar;
