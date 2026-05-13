const express = require("express");
const router = express.Router();
const db = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

// ✅ GET all donations (public)
router.get("/", (req, res) => {
    console.log("📥 Fetching all donations...");

    const sql = `
        SELECT donations.*, users.name AS donor_name 
        FROM donations 
        JOIN users ON donations.user_id = users.id
        ORDER BY donations.created_at DESC`;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("❌ Error fetching donations:", err);
            return res.status(500).json({ message: "Internal server error" });
        }
        res.status(200).json(results);
    });
});

// ✅ GET donations by logged-in user (Protected)
router.get("/my", authMiddleware, (req, res) => {
    const userId = req.user.id;
    const sql = "SELECT * FROM donations WHERE user_id = ? ORDER BY created_at DESC";

    db.query(sql, [userId], (err, results) => {
        if (err) {
            console.error("❌ Error fetching user donations:", err);
            return res.status(500).json({ message: "Internal server error" });
        }
        res.status(200).json(results);
    });
});

// ✅ POST new donation (Protected)
router.post("/", authMiddleware, (req, res) => {
    const {
        food_item,
        category,
        quantity,
        expiry_date,
        location,
        notes,
        preferred_time,
        status
    } = req.body;

    const user_id = req.user.id;

    const sql = `
        INSERT INTO donations (
            user_id, food_item, category, quantity,
            expiry_date, location, notes, preferred_time, status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        user_id,
        food_item,
        category,
        quantity,
        expiry_date || null,
        location,
        notes || null,
        preferred_time || null,
        status || 'available'
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("❌ Error inserting donation:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.status(201).json({
            message: "Donation submitted successfully",
            donationId: result.insertId
        });
    });
});

// ✅ PUT (Edit donation) by ID (Protected)
router.put("/:id", authMiddleware, (req, res) => {
    const donationId = req.params.id;
    const userId = req.user.id;

    const {
        food_item,
        category,
        quantity,
        expiry_date,
        location,
        notes,
        preferred_time,
        status
    } = req.body;

    const sql = `
        UPDATE donations 
        SET food_item = ?, category = ?, quantity = ?, expiry_date = ?, location = ?, 
            notes = ?, preferred_time = ?, status = ?
        WHERE id = ? AND user_id = ?`;

    const values = [
        food_item,
        category,
        quantity,
        expiry_date || null,
        location,
        notes || null,
        preferred_time || null,
        status || 'available',
        donationId,
        userId
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("❌ Error updating donation:", err);
            return res.status(500).json({ message: "Internal server error" });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Donation not found or not authorized" });
        }
        res.json({ message: "Donation updated successfully" });
    });
});

// ✅ DELETE donation by ID (Protected)
router.delete("/:id", authMiddleware, (req, res) => {
    const donationId = req.params.id;
    const userId = req.user.id;

    const sql = "DELETE FROM donations WHERE id = ? AND user_id = ?";
    db.query(sql, [donationId, userId], (err, result) => {
        if (err) {
            console.error("❌ Error deleting donation:", err);
            return res.status(500).json({ message: "Internal server error" });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Donation not found or not authorized" });
        }
        res.json({ message: "Donation deleted successfully" });
    });
});

module.exports = router;
