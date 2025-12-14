import React, { useState, useEffect } from "react";
import logo from '../assets/logo.png';

function ITSupportPage() {
    const [faqs, setFaqs] = useState([]);
    const [newFaq, setNewFaq] = useState({
        question: "",
        answer: "",
        category: "",
        functionality: "",
    });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterCategory, setFilterCategory] = useState("");
    const [filterFunctionality, setFilterFunctionality] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Check if the user is authenticated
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

        // Fetch FAQs only if authenticated
        const fetchFaqs = async () => {
            try {
                const response = await fetch("http://localhost:5050/players/faq/getallfaq", {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`, // Pass the token in the header
                    },
                }); // Adjust the URL if necessary
                if (response.ok) {
                    const data = await response.json();
                    setFaqs(data);
                } else {
                    console.error("Failed to fetch FAQs");
                }
            } catch (error) {
                console.error("Error fetching FAQs:", error);
            } finally {
                setLoading(false); // Set loading to false after fetching is complete
            }
        };
        fetchFaqs();
    }, []);

    // Handle Search
    const handleSearch = (e) => {
        setSearchQuery(e.target.value.toLowerCase());
    };

    // Handle Filter by Category
    const handleFilterCategory = (e) => {
        setFilterCategory(e.target.value);
    };

    // Handle Filter by Functionality
    const handleFilterFunctionality = (e) => {
        setFilterFunctionality(e.target.value);
    };

    // Filter FAQs based on search and filters
    const filteredFaqs = faqs.filter((faq) => {
        const matchesSearch = faq.question.toLowerCase().includes(searchQuery);
        const matchesCategory = filterCategory ? faq.category === filterCategory : true;
        const matchesFunctionality = filterFunctionality ? faq.functionality === filterFunctionality : true;
        return matchesSearch && matchesCategory && matchesFunctionality;
    });

    if (loading) return <p>Loading FAQs...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    return (
        <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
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
                            color: '#FF8778',
                            textDecoration: 'none',
                            fontSize: '26px',
                            alignSelf: 'center',
                        }}
                    >
                        Support
                    </a>
                </nav>
            </header>
            <main>
                <h2 style={{ marginTop: "20px" }}>TP IT Support!</h2>
                <h3>FAQs</h3>

                {/* Search and Filters */}
                <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
                    <input
                        type="text"
                        placeholder="Search about FAQs"
                        onChange={handleSearch}
                        style={{ padding: "10px", flex: "1" }}
                    />
                    <select onChange={handleFilterCategory} style={{ padding: "10px" }}>
                        <option value="">Category</option>
                        <option value="Website">Website</option>
                        <option value="Security">Security</option>
                        <option value="Account">Account</option>
                        <option value="Technical">Technical</option>
                    </select>
                    <select onChange={handleFilterFunctionality} style={{ padding: "10px" }}>
                        <option value="">Functionality</option>
                        <option value="Player Management">Player Management</option>
                        <option value="Error Management">Error Management</option>
                        <option value="Event Management">Event Management</option>
                        <option value="Website Security">Website Security</option>
                    </select>
                </div>

                {/* FAQ List */}
                <div>
                    {filteredFaqs.length > 0 ? (
                        filteredFaqs.map((faq, index) => (
                            <div key={faq._id} style={{ marginBottom: "10px" }}>
                                <strong>{index + 1}. {faq.question}</strong>
                                <p style={{ marginLeft: "20px" }}>Ans: {faq.answer}</p>
                            </div>
                        ))
                    ) : (
                        <p>No FAQs found.</p>
                    )}
                </div>
            </main>
        </div>
    );
}

export default ITSupportPage;
