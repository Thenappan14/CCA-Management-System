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

    // Categories and functionalities for the filter and dropdowns
    const categories = ["Website", "Security", "Account", "Technical"];
    const functionalities = ["Player Management", "Error Management", "Event Management", "Website Security"];

    // Fetch FAQs from the backend
    useEffect(() => {
        const fetchFaqs = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch("http://localhost:5050/players/faq/getallfaq", {
                    headers: {
                        Authorization: `Bearer ${token}`, // Attach token in the Authorization header
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    setFaqs(data);
                } else {
                    console.error("Failed to fetch FAQs");
                }
            } catch (error) {
                console.error("Error fetching FAQs:", error);
            }
        };
        fetchFaqs();
    }, []);

    // Handle Add FAQ
    const handleAddFaq = async () => {
        if (!newFaq.question || !newFaq.answer || !newFaq.category || !newFaq.functionality) {
            alert("Please fill in all fields");
            return;
        }

        try {
            const token = localStorage.getItem("token");
            const response = await fetch("http://localhost:5050/players/faq/addfaq", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`, // Attach token in the Authorization header
                },
                body: JSON.stringify(newFaq),
            });

            if (response.ok) {
                alert("FAQ added successfully!");
                setNewFaq({ question: "", answer: "", category: "", functionality: "" });
                setIsModalOpen(false); // Close the modal
                window.location.reload(); // Refresh the page
            } else {
                const errorData = await response.json();
                alert(`Failed to add FAQ: ${errorData.message}`);
            }
        } catch (error) {
            console.error("Error adding FAQ:", error);
            alert("An error occurred while adding the FAQ.");
        }
    };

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
                        {categories.map((category, index) => (
                            <option key={index} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>
                    <select onChange={handleFilterFunctionality} style={{ padding: "10px" }}>
                        <option value="">Functionality</option>
                        {functionalities.map((functionality, index) => (
                            <option key={index} value={functionality}>
                                {functionality}
                            </option>
                        ))}
                    </select>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        style={{ padding: "10px", backgroundColor: "#4CAF50", color: "white", border: "none", borderRadius: "5px" }}
                    >
                        + Add FAQ
                    </button>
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

            {/* Add FAQ Modal */}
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
                        width: "400px",
                    }}
                >
                    <h3>Add a New FAQ</h3>
                    <input
                        type="text"
                        placeholder="Enter question"
                        value={newFaq.question}
                        onChange={(e) => setNewFaq((prev) => ({ ...prev, question: e.target.value }))}
                        style={{ padding: "10px", width: "100%", marginBottom: "10px" }}
                    />
                    <textarea
                        placeholder="Enter answer"
                        value={newFaq.answer}
                        onChange={(e) => setNewFaq((prev) => ({ ...prev, answer: e.target.value }))}
                        style={{ padding: "10px", width: "100%", marginBottom: "10px", height: "80px" }}
                    />
                    <select
                        value={newFaq.category}
                        onChange={(e) => setNewFaq((prev) => ({ ...prev, category: e.target.value }))}
                        style={{ padding: "10px", width: "100%", marginBottom: "10px" }}
                    >
                        <option value="">Select category</option>
                        {categories.map((category, index) => (
                            <option key={index} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>
                    <select
                        value={newFaq.functionality}
                        onChange={(e) => setNewFaq((prev) => ({ ...prev, functionality: e.target.value }))}
                        style={{ padding: "10px", width: "100%", marginBottom: "10px" }}
                    >
                        <option value="">Select functionality</option>
                        {functionalities.map((functionality, index) => (
                            <option key={index} value={functionality}>
                                {functionality}
                            </option>
                        ))}
                    </select>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <button
                            onClick={handleAddFaq}
                            style={{ padding: "10px 20px", backgroundColor: "#4CAF50", color: "white", border: "none", borderRadius: "5px" }}
                        >
                            Save
                        </button>
                        <button
                            onClick={() => setIsModalOpen(false)}
                            style={{ padding: "10px 20px", backgroundColor: "#f44336", color: "white", border: "none", borderRadius: "5px" }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ITSupportPage;
