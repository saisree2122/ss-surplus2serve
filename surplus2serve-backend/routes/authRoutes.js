const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// User Registration
router.post("/register", async (req, res) => {
    
    console.log("🔍 Received body:", req.body); // Add this line!
    const {
        fullname,
        email,
        password,
        confirmPassword,
        role,
        organization,
        contact,
        location
    } = req.body;

    if (!fullname || !email || !password || !confirmPassword || !role || !contact || !location) {
        return res.status(400).json({ message: "All required fields must be filled" });
    }
    

    if (password !== confirmPassword) {
        return res.status(400).json({ message: "Passwords do not match" });
    }

    try {
        const checkSql = "SELECT id FROM users WHERE email = ?";
        db.query(checkSql, [email], async (checkErr, checkResult) => {
            if (checkErr) {
                console.error("❌ Email check error:", checkErr);
                return res.status(500).json({ message: "Database error" });
            }

            if (checkResult.length > 0) {
                return res.status(409).json({ message: "Email already registered" });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const insertSql = `
                INSERT INTO users (name, email, password, role, organization, contact, location)
                VALUES (?, ?, ?, ?, ?, ?, ?)`;
            const values = [
                fullname,
                email,
                hashedPassword,
                role,
                organization || null,
                contact || null,
                location || null
            ];

            db.query(insertSql, values, (insertErr, result) => {
                if (insertErr) {
                    console.error("❌ Registration Error:", insertErr);
                    return res.status(500).json({ message: "Database error", error: insertErr.message });
                }

                const newUser = {
                    id: result.insertId,
                    name: fullname,
                    email,
                    role,
                    organization,
                    contact,
                    location
                };

                // Generate token
                const token = jwt.sign({ id: newUser.id }, process.env.JWT_SECRET, { expiresIn: "1h" });

                res.status(201).json({
                    message: "User registered and logged in successfully!",
                    token,
                    user: newUser
                });
            });
        });
    } catch (error) {
        console.error("❌ Registration Server Error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// User Login
router.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const sql = "SELECT * FROM users WHERE email = ?";
    db.query(sql, [email], async (err, results) => {
        if (err) {
            console.error("❌ Database Error:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        if (results.length === 0) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const user = results[0];

        try {
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: "Invalid credentials" });
            }

            if (!process.env.JWT_SECRET) {
                return res.status(500).json({ message: "JWT Secret is missing" });
            }

            const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" });

            res.json({
                message: "Login successful",
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    organization: user.organization,
                    contact: user.contact,
                    location: user.location
                }
            });
        } catch (error) {
            console.error("❌ JWT Error:", error);
            res.status(500).json({ message: "Server error", error: error.message });
        }
    });
});

// Protected Route Example
router.get("/profile", authMiddleware, (req, res) => {
    res.json({ message: "This is a protected profile route", user: req.user });
});

module.exports = router;
