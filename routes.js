const express = require("express");
const router = express.Router();
const db = require("./db");

router.get("/", (req, res) => {
    res.send("Inquiry Route Working with MySQL");
});

router.post("/", (req, res) => {
    const { name, company, email, phone, message } = req.body;

    const sql = `
        INSERT INTO inquiries 
        (name, company, email, phone, message)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [name, company, email, phone, message], (err, result) => {
        if (err) {
            console.log("Insert Error:", err);
            return res.status(500).json({
                success: false,
                message: "Failed to save inquiry"
            });
        }

        console.log("DATA SAVED TO MYSQL");

        res.status(200).json({
            success: true,
            message: "Inquiry Submitted Successfully"
        });
    });
});

router.get("/all", (req, res) => {
    const sql = "SELECT * FROM inquiries ORDER BY created_at DESC";

    db.query(sql, (err, results) => {
        if (err) {
            console.log("Fetch Error:", err);
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json(results);
    });
});

router.delete("/:id", (req, res) => {
    const sql = "DELETE FROM inquiries WHERE id = ?";

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            console.log("Delete Error:", err);
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json({
            success: true,
            message: "Inquiry Deleted Successfully"
        });
    });
});

module.exports = router;