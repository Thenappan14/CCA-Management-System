import express from "express";
import db from "../db/conn.mjs";
import { ObjectId } from "mongodb";
import path from 'path';
import { fileURLToPath } from 'url'; // Required for ES Modules
import { dirname } from 'path';
import fs from "fs";
import multer from "multer";
import * as jwt from '../utils/jwt.mjs'; // Import everything from the module
const { generateToken } = jwt; // Destructure generateToken from the imported module
import { authenticateToken } from '../middleware/auth.js';  // Import authenticateToken from auth.js

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Define upload directory at a global scope
const uploadDir = path.join(__dirname, "../../public/players");

// Ensure the upload directory exists
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true }); // Create directory if it doesn't exist
}

// This section will help you sign up a new person either staff/student into the application
router.post('/signup', async (req, res) => {
    try {
        const { identity, name, email, studentID, staffID, password } = req.body;

        // Validate required fields
        if (!identity || !name || !email || !password || (identity === 'Student' && !studentID) || (identity === 'Staff' && !staffID)) {
            return res.status(400).send({ message: 'All required fields must be provided.' });
        }

        // For students, verify the studentID matches a playerID in the players collection
        if (identity === 'Student') {
            const collection = await db.collection('players');

            // Check if the studentID exists in the players collection
            const player = await collection.findOne({ _id: new ObjectId(studentID) });

            if (!player) {
                return res.status(404).send({ message: 'Invalid student ID. Sign-up not allowed.' });
            }
        }

        // Construct the new user document
        const newUser = {
            identity,
            name,
            email,
            password,
            staffStudentID: identity === 'Staff' ? staffID : studentID,
            createdAt: new Date(),
        };

        const usersCollection = await db.collection('users');
        const result = await usersCollection.insertOne(newUser);

        res.status(201).send({
            message: `Account for ${identity} with name ${name} created successfully!`,
        });
    } catch (error) {
        console.error('Error during signup:', error);
        res.status(500).send({ message: 'Internal Server Error' });
    }
});

// This section will help you login an existing person either staff/student into the application
router.post('/login', async (req, res) => {
    try {
        console.log('Request Body:', req.body);

        const { identity, staffStudentID, password } = req.body;

        // Validate required fields
        if (!identity || !staffStudentID || !password) {
            return res.status(400).send({ message: "Both identity, ID, and password are required." });
        }

        // Query the database for the user
        const user = await db.collection('users').findOne({ identity, staffStudentID, password });

        // If no user is found, return 401 Unauthorized
        if (!user) {
            return res.status(401).send({ message: "Invalid ID or password." });
        }

        // Generate a JWT token
        const token = generateToken(user);

        // If a match is found, return the user details along with the token
        res.status(200).send({
            message: "Login successful!",
            user: {
                identity: user.identity,
                name: user.name,
                email: user.email,
                staffStudentID: user.staffStudentID,
            },
            token, // Send the JWT token to the user
        });
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).send({ message: "Internal Server Error" });
    }
});

// This section will get the details of the logged in user
router.get('/user/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        // Log the received ID for debugging
        console.log("ID received:", id);

        // Check whether to treat as staffStudentID or _id explicitly
        const query = { $or: [{ staffStudentID: id }, { _id: ObjectId.isValid(id) ? new ObjectId(id) : null }] };

        // Log the query being used
        console.log("Query used:", query);

        const collection = await db.collection('users');
        const user = await collection.findOne(query);

        if (!user) {
            return res.status(404).send({ message: "User not found." });
        }

        res.status(200).send({
            message: "User details fetched successfully.",
            user: {
                name: user.name,
                identity: user.identity,
            },
        });
    } catch (error) {
        console.error('Error fetching user details:', error);
        res.status(500).send({ message: "Internal Server Error" });
    }
});

// This is the route to edit user information
router.put('/userinfo/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const updatedData = req.body;

        console.log("Received ID:", id);
        console.log("Received Payload:", updatedData);

        if (!ObjectId.isValid(id)) {
            console.error("Invalid User ID");
            return res.status(400).json({ message: "Invalid User ID" });
        }

        // Fetch the current user details to compare the `staffStudentID`
        const user = await db.collection('users').findOne({ _id: new ObjectId(id) });
        if (!user) {
            console.error("User not found for ID:", id);
            return res.status(404).json({ message: "User not found" });
        }

        // Filter the updated data to allow only valid fields
        const allowedUpdates = ["name", "email", "password", "staffStudentID", "identity"];
        const updates = Object.keys(updatedData).filter((key) => allowedUpdates.includes(key));
        const filteredData = updates.reduce((obj, key) => {
            obj[key] = updatedData[key];
            return obj;
        }, {});

        console.log("Filtered Data for Update:", filteredData);

        const result = await db.collection('users').updateOne(
            { _id: new ObjectId(id) },
            { $set: filteredData }
        );

        console.log("Update Result:", result);

        if (result.matchedCount === 0) {
            console.error("User not found for ID:", id);
            return res.status(404).json({ message: "User not found" });
        }

        // Check if the `staffStudentID` has changed
        const requiresReLogin = updatedData.staffStudentID && updatedData.staffStudentID !== user.staffStudentID;

        res.status(200).json({
            message: "User details updated successfully!",
            requiresReLogin,
        });
    } catch (error) {
        console.error("Error updating user details:", error);
        res.status(500).json({ message: "Internal Server Error: " + error.message });
    }
});

// Route to fetch user details based on userId (either ObjectId or staffStudentID)
router.get('/userinfo/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        console.log("Received ID:", id);

        // Define the query to search both `_id` and `staffStudentID`
        const query = ObjectId.isValid(id)
            ? { $or: [{ _id: new ObjectId(id) }, { staffStudentID: id }] }
            : { staffStudentID: id };

        console.log("Query being used:", query);

        const collection = await db.collection('users');
        const user = await collection.findOne(query);

        if (!user) {
            console.log("No user found with query:", query);
            return res.status(404).send({ message: "User not found." });
        }

        console.log("User found:", user);

        res.status(200).send({
            message: "User details fetched successfully.",
            user,
        });
    } catch (error) {
        console.error('Error fetching user details:', error);
        res.status(500).send({ message: "Internal Server Error" });
    }
});

// route te get the user id by the player id in local storage;
router.get('/userinfo/bystaffstudentid/:staffStudentID', authenticateToken, async (req, res) => {
    try {
        const { staffStudentID } = req.params;

        // Validate the staffStudentID parameter
        if (!staffStudentID) {
            return res.status(400).json({ message: "staffStudentID is required" });
        }

        // Query the database to find the user by staffStudentID
        const user = await db.collection('users').findOne({ staffStudentID });

        // If user not found, return a 404 error
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Return only the _id
        res.status(200).json({ _id: user._id });
    } catch (error) {
        console.error("Error fetching user by staffStudentID:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Fetch player image path based on userId
router.get("/userinfo/image/:userId", authenticateToken, async (req, res) => {
    try {
        const { userId } = req.params;

        // Validate userId
        if (!ObjectId.isValid(userId)) {
            return res.status(400).json({ message: "Invalid user ID format." });
        }

        // Fetch the user details from the `users` collection
        const usersCollection = await db.collection("users");
        const user = await usersCollection.findOne({ staffStudentID: userId });

        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        // Use the staffStudentID to fetch the player details
        const playersCollection = await db.collection("players");
        const player = await playersCollection.findOne({ _id: new ObjectId(user.staffStudentID) });

        if (!player || !player.image) {
            return res.status(404).json({ message: "Player image not found." });
        }

        // Respond with the image path
        res.status(200).json({ image: player.image });
    } catch (error) {
        console.error("Error fetching player image:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// This section will help you get a list of all the player records
router.get("/", authenticateToken, async (req, res) => {
    let collection = await db.collection("players");
    let results = await collection.find({}).toArray();
    res.send(results).status(200);
});

// Public route to fetch players without authentication
router.get("/public", async (req, res) => {
    try {
        let collection = await db.collection("players");
        let results = await collection.find({}).toArray();
        res.status(200).send(results);
    } catch (error) {
        console.error("Error fetching players:", error);
        res.status(500).send("Failed to fetch players");
    }
});

// This section will help you get a single player record by its ID
router.get("/:id", authenticateToken, async (req, res) => {
    let collection = await db.collection("players");
    let query = { _id: new ObjectId(req.params.id) };
    let result = await collection.findOne(query);

    if (!result) res.send("Not found").status(404);
    else res.send(result).status(200);
});

// This section will help you create a new player record
// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir); // Use the globally defined uploadDir
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname); // Save the file with its original name
    },
});

const upload = multer({ storage });

// POST route to upload the file and add player
router.post("/", upload.single("image"), async (req, res) => {
    try {
        const { name, year, position } = req.body;

        // Validate required fields
        if (!req.file || !name || !year || !position) {
            return res.status(400).json({ message: "All fields are required." });
        }

        // Save relative path for serving the image
        const imagePath = `/players/${req.file.originalname}`;

        // Insert player record into database
        const newDocument = {
            image: imagePath,
            name,
            year,
            position,
            createdAt: new Date(),
        };

        const collection = await db.collection("players");
        const result = await collection.insertOne(newDocument);

        res.status(201).json({ message: "Player added successfully", player: newDocument });
    } catch (error) {
        console.error("Error adding player:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// This section will help you update a player record by its ID
router.put("/:id", upload.single("image"), async (req, res) => {
    const { id } = req.params;

    try {
        // Extract fields from `req.body`
        const updatedData = {
            name: req.body.name,
            year: req.body.year,
            position: req.body.position,
            image: req.file ? `/players/${req.file.filename}` : req.body.image, // Use new file or existing image
        };

        const collection = await db.collection("players");
        const result = await collection.updateOne(
            { _id: new ObjectId(id) },
            { $set: updatedData }
        );

        if (result.modifiedCount > 0) {
            res.status(200).json({ message: "Player updated successfully!", updatedData });
        } else {
            res.status(404).json({ message: "Player not found or no changes made." });
        }
    } catch (error) {
        console.error("Error updating player:", error);
        res.status(500).json({ message: "Failed to update player." });
    }
});

// This section will help you delete a player record
router.delete("/:id", authenticateToken, async (req, res) => {
    const query = { _id: new ObjectId(req.params.id) };

    const collection = db.collection("players");
    let result = await collection.deleteOne(query);

    res.send(result).status(200);
});

// This section will help you add a event in the calendar
router.post("/event", authenticateToken, async (req, res) => {
    try {
        const { title, description, start, end } = req.body;

        // Validate required fields
        if (!title || !start || !end) {
            return res.status(400).json({ message: "Title, start date, and end date are required." });
        }

        // Ensure start and end are valid ISO 8601 dates
        const startDate = new Date(start);
        const endDate = new Date(end);

        if (isNaN(startDate) || isNaN(endDate)) {
            return res.status(400).json({ message: "Invalid date format. Please use ISO 8601 format." });
        }

        if (startDate >= endDate) {
            return res.status(400).json({ message: "Start date must be before end date." });
        }

        // Insert event record into database
        const newDocument = {
            title,
            description: description || "", // Optional field
            start: startDate.toISOString(),
            end: endDate.toISOString(),
            createdAt: new Date(),
        };

        const collection = await db.collection("events");
        const result = await collection.insertOne(newDocument);

        res.status(201).json({ message: "Event added successfully", event: newDocument });
    } catch (error) {
        console.error("Error adding event:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// This section will help you get all events
router.get("/events/getevents", authenticateToken, async (req, res) => {
    console.log("get for player is working");
    try {
        console.log("GET /players/getevents route accessed");

        // Access the events collection
        const collection = await db.collection("events");

        // Fetch all events
        const results = await collection.find({}).toArray();

        // Check if no events are found
        if (!results || results.length === 0) {
            return res.status(404).json({ message: "No events found" });
        }

        // Convert ObjectId to string for each event
        const serializedResults = results.map((event) => ({
            ...event,
            _id: event._id.toString(),
            attendance: event.attendance
                ? event.attendance.map((attendee) => ({
                    ...attendee,
                    playerId: attendee.playerId ? attendee.playerId.toString() : null,
                }))
                : [],
        }));

        // Log and send the serialized events
        console.log("Events fetched:", serializedResults);
        res.status(200).json(serializedResults);
    } catch (error) {
        console.error("Error fetching events:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
});

// This section will help you get event detail by id
router.get("/events/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid ObjectId" });
        }

        const collection = await db.collection("events");
        const result = await collection.findOne({ _id: new ObjectId(id) });

        if (!result) {
            return res.status(404).json({ message: "Event not found" });
        }

        res.status(200).json(result);
    } catch (error) {
        console.error("Error fetching event:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// This section will help you update event by id
router.put("/events/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, start, end } = req.body;
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid ObjectId" });
        }
        const collection = await db.collection("events");
        const result = await collection
            .updateOne({ _id: new ObjectId(id) }, {
                $set: {
                    title,
                    description,
                    start,
                    end,
                },
            });
        res.status(200).json(result);
    } catch (error) {
        console.error("Error updating event:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// This section will help you delete event by id
router.delete("/events/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid ObjectId" });
        }
        const collection = await db.collection("events");
        const result = await collection.deleteOne({ _id: new ObjectId(id) });
        res.status(200).json(result);
    } catch (error) {
        console.error("Error deleting event:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// This section will help add attendance of players in the team
router.post("/events/:id/attendance", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params; // Event ID from URL
        const { activityDescription, activityDate, attendance } = req.body; // Extract fields from request body

        // Validate Event ID
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid ObjectId" });
        }

        // Validate required fields
        if (!activityDescription || !activityDate || !attendance || !Array.isArray(attendance)) {
            return res.status(400).json({ message: "Invalid data format. Ensure all fields are provided correctly." });
        }

        // Prepare attendance data
        const attendanceData = attendance.map((item) => ({
            playerId: ObjectId.isValid(item.playerId) ? new ObjectId(item.playerId) : item.playerId,
            playerName: item.playerName,
            present: item.present,
        }));

        // Update the event with attendance data
        const eventsCollection = await db.collection("events");
        const eventsResult = await eventsCollection.updateOne(
            { _id: new ObjectId(id) },
            {
                $set: {
                    activityDescription,
                    activityDate,
                },
                $push: {
                    attendance: { $each: attendanceData },
                },
            }
        );

        if (eventsResult.modifiedCount > 0) {
            // Add data to the `attendance` collection
            const attendanceCollection = await db.collection("attendance");
            const attendanceInsertResult = await attendanceCollection.insertOne({
                eventId: new ObjectId(id),
                activityDescription,
                activityDate,
                attendance: attendanceData,
                createdAt: new Date(),
            });

            if (attendanceInsertResult.insertedId) {
                res.status(200).json({ message: "Attendance added successfully." });
            } else {
                res.status(500).json({ message: "Failed to update the attendance collection." });
            }
        } else {
            res.status(404).json({ message: "Event not found." });
        }
    } catch (error) {
        console.error("Error adding attendance:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
});

// This section will help you get all the attendance records of players
router.get("/attendance/getattendance", authenticateToken, async (req, res) => {
    try {
        const collection = db.collection("attendance");
        const results = await collection.find({}).toArray();
        res.status(200).json(results);
    } catch (error) {
        console.error("Error fetching attendance:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// This section will help you get the attendance record by ID
router.get('/attendance/getattendance/:userId', authenticateToken, async (req, res) => {
    try {
        const { userId } = req.params;

        if (!ObjectId.isValid(userId)) {
            return res.status(400).json({ message: 'Invalid user ID.' });
        }

        const collection = db.collection('attendance');
        const attendanceRecords = await collection.find({ 'attendance.playerId': new ObjectId(userId) }).toArray();

        const filteredAttendance = attendanceRecords.map((record) => ({
            _id: record._id,
            eventId: record.eventId,
            activityDescription: record.activityDescription,
            activityDate: record.activityDate,
            attendance: record.attendance.filter((player) => player.playerId.toString() === userId),
        }));

        if (filteredAttendance.length === 0) {
            return res.status(404).json({ message: 'No attendance records found for this user.' });
        }

        res.status(200).json({ attendance: filteredAttendance });
    } catch (error) {
        console.error('Error fetching attendance records:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// This section will help me edit the attendance of players
router.put("/attendance/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params; // Get ID from the route parameter
        const { activityDescription, activityDate, attendance } = req.body; // Destructure fields from the body
        // Validate ObjectId
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid ObjectId" });
        }
        // Ensure all required fields are provided
        if (!activityDescription || !activityDate || !Array.isArray(attendance)) {
            return res
                .status(400)
                .json({ message: "Invalid data format. Ensure all required fields are provided." });
        }
        const collection = db.collection("attendance"); // Access the attendance collection

        // Perform the update operation
        const result = await collection.updateOne(
            { _id: new ObjectId(id) },
            {
                $set: {
                    activityDescription,
                    activityDate,
                    attendance,
                },
            }
        );

        // Check if the update was successful
        if (result.matchedCount === 0) {
            return res.status(404).json({ message: "Attendance record not found" });
        }

        res.status(200).json({ message: "Attendance record updated successfully", result });
    } catch (error) {
        console.error("Error updating attendance:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// This section will help delete the attendance record
router.delete("/attendance/deleteattendance/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params; // Get the ID from the route parameter

        // Validate the ID
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid ID format" });
        }
        const collection = db.collection("attendance");
        const result = await collection.deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 1) {
            res.status(200).json({ message: "Attendance record deleted successfully" });
        } else {
            res.status(404).json({ message: "Attendance record not found" });
        }
    } catch (error) {
        console.error("Error deleting attendance:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
});

// This section is to add faq to the database
router.post("/faq/addfaq", authenticateToken, async (req, res) => {
    try {
        // Destructure the required fields from the request body
        const { question, answer, category, functionality } = req.body;

        // Validate required fields
        if (!question || !answer || !category || !functionality) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Connect to the database collection
        const collection = db.collection("faq");

        // Insert the FAQ into the collection
        const result = await collection.insertOne({
            question,
            answer,
            category,
            functionality,
            createdAt: new Date(),
        });

        // Respond with success
        res.status(201).json({ message: "FAQ added successfully", result });
    } catch (error) {
        console.error("Error adding FAQ:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// This section will help you get all the faq records
router.get("/faq/getallfaq", authenticateToken, async (req, res) => {
    try {
        const collection = db.collection("faq");
        const results = await collection.find({}).toArray();
        res.status(200).json(results);
    }
    catch (error) {
        console.error("Error fetching FAQ:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

export default router;