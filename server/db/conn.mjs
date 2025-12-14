import { MongoClient } from "mongodb";

const client = new MongoClient("mongodb://localhost:27017");

let conn;
try {
    console.log("Connecting to local MongoDB");
    conn = await client.connect();
    console.log("Connected successfully to local MongoDB");
} catch (err) {
    console.error("Failed to connect toMongoDB:", err);
    process.exit(1); //Exit the process with an error code
}

const db = conn.db("players");

// Optional: Use event listeners to monitor connection status
client.on('serverOpening', () => console.log('MongoDB server connection opened'));
client.on('serverClosed', () => console.log('MongoDB server connection closed'));
client.on('serverDescriptionChanged', (event) => console.log('MongoDB server description changed:', event));

export default db;
