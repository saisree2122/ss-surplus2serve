require("dotenv").config(); // Load environment variables

const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const db = require("./db"); // Import MySQL connection
const authRoutes = require("./routes/authRoutes"); // Import auth routes
const donationRoutes = require("./routes/donationRoutes"); // Import donations route


const app = express();

// Middleware
app.use(express.json());
app.use(cors());

console.log("🛠 Loaded DB Config:");
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_PASSWORD:", process.env.DB_PASSWORD ? "******" : "Not Set");
console.log("DB_NAME:", process.env.DB_NAME);

app.use("/api/donations", donationRoutes); // Register route
// Routes
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;
console.log("✅ Auth routes registered!");

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
app.get("/", (req, res) => {
    res.send("Server is running!");
});


