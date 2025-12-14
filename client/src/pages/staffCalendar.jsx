import React, { useState, useEffect } from "react";
import Fullcalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import logo from "../assets/logo.png";

function StaffCalendar() {
    const [calendarApi, setCalendarApi] = useState(null);
    const [events, setEvents] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [eventDetails, setEventDetails] = useState({
        title: "",
        description: "",
        start: "",
        end: "",
    });

    // Fetch all events when the component mounts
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

    const handleEventAdd = () => {
        setSelectedEvent(null); // Clear any selected event
        setEventDetails({ title: "", description: "", start: "", end: "" });
        setIsModalOpen(true);
    };

    const handleEventClick = (info) => {
        const event = events.find((e) => e._id === info.event.id);
        if (event) {
            setSelectedEvent(event);
            setEventDetails({
                title: event.title,
                description: event.description,
                start: event.start,
                end: event.end,
            });
            setIsModalOpen(true);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setEventDetails({ ...eventDetails, [name]: value });
    };

    const handleSaveEvent = async () => {
        if (eventDetails.title && eventDetails.start && eventDetails.end) {
            try {
                const token = localStorage.getItem("token"); // Get token from localStorage
                if (selectedEvent) {
                    // Update existing event
                    const response = await fetch(`http://localhost:5050/players/events/${selectedEvent._id}`, {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`, // Attach token in the Authorization header
                        },
                        body: JSON.stringify(eventDetails),
                    });

                    if (response.ok) {
                        alert("Event updated successfully!");
                        const updatedEvent = await response.json();

                        // Update the events state
                        setEvents(events.map((e) => (e._id === selectedEvent._id ? { ...e, ...eventDetails } : e)));
                    } else {
                        alert("Failed to update the event.");
                    }
                } else {
                    // Add new event
                    const response = await fetch("http://localhost:5050/players/event", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`, // Attach token in the Authorization header
                        },
                        body: JSON.stringify(eventDetails),
                    });

                    if (response.ok) {
                        const newEvent = await response.json();
                        alert("Event added successfully!");

                        // Add event to the events state
                        setEvents([...events, newEvent.event]);
                    } else {
                        alert("Failed to add the event.");
                    }
                }
                setIsModalOpen(false);
            } catch (error) {
                console.error("Error saving event:", error);
                alert("An error occurred while saving the event.");
            }
        } else {
            alert("Please fill in all required fields.");
        }
    };

    const handleDeleteEvent = async () => {
        if (selectedEvent) {
            try {
                const token = localStorage.getItem("token"); // Get token from localStorage
                const response = await fetch(`http://localhost:5050/players/events/${selectedEvent._id}`, {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`, // Attach token in the Authorization header
                    },
                });

                if (response.ok) {
                    alert("Event deleted successfully!");

                    // Remove event from the events state
                    setEvents(events.filter((e) => e._id !== selectedEvent._id));
                } else {
                    alert("Failed to delete the event.");
                }
            } catch (error) {
                console.error("Error deleting event:", error);
                alert("An error occurred while deleting the event.");
            }
        }
        setIsModalOpen(false);
    };

    return (
        <div className="staff-calendar">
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

            {/* Add Event Button */}
            <div
                style={{
                    position: "relative",
                    marginTop: "120px",
                    marginLeft: "20px",
                    zIndex: 2000, // Ensure it's above other elements
                }}
            >
                <button
                    onClick={handleEventAdd}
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
                    Add Event
                </button>
            </div>

            {/* Calendar */}
            <main className="calendar-main" style={{ marginTop: "20px" }}>
                <Fullcalendar
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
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
                    }))}
                    height={"80vh"} // Adjust height for layout
                    eventClick={handleEventClick}
                />
            </main>

            {/* Modal */}
            {isModalOpen && (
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
                    <h3>{selectedEvent ? "Edit Event" : "Add Event"}</h3>
                    <label>
                        Event Name:
                        <input
                            type="text"
                            name="title"
                            value={eventDetails.title}
                            onChange={handleInputChange}
                            style={{ margin: "10px 0", padding: "5px", width: "100%" }}
                        />
                    </label>
                    <label>
                        Description:
                        <textarea
                            name="description"
                            value={eventDetails.description}
                            onChange={handleInputChange}
                            style={{
                                margin: "10px 0",
                                padding: "5px",
                                width: "100%",
                                height: "80px",
                            }}
                        />
                    </label>
                    <label>
                        Start Date:
                        <input
                            type="datetime-local"
                            name="start"
                            value={eventDetails.start}
                            onChange={handleInputChange}
                            style={{ margin: "10px 0", padding: "5px", width: "100%" }}
                        />
                    </label>
                    <label>
                        End Date:
                        <input
                            type="datetime-local"
                            name="end"
                            value={eventDetails.end}
                            onChange={handleInputChange}
                            style={{ margin: "10px 0", padding: "5px", width: "100%" }}
                        />
                    </label>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
                        <button
                            onClick={handleSaveEvent}
                            style={{
                                padding: "10px 20px",
                                backgroundColor: "#4CAF50",
                                color: "white",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer",
                            }}
                        >
                            Save
                        </button>
                        {selectedEvent && (
                            <button
                                onClick={handleDeleteEvent}
                                style={{
                                    padding: "10px 20px",
                                    backgroundColor: "#f44336",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "5px",
                                    cursor: "pointer",
                                }}
                            >
                                Delete
                            </button>
                        )}
                        <button
                            onClick={() => setIsModalOpen(false)}
                            style={{
                                padding: "10px 20px",
                                backgroundColor: "#888888",
                                color: "white",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer",
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default StaffCalendar;
