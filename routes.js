const express = require("express");
const router = express.Router();
const db = require("./db");
const nodemailer = require("nodemailer");

// Gmail email notification setup
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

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

        // Keep the inquiry successful even if the email notification fails.
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.NOTIFY_EMAIL) {
            console.error("Email notification skipped: email environment variables are missing.");
            return res.status(200).json({
                success: true,
                message: "Inquiry Submitted Successfully"
            });
        }

        const mailOptions = {
            from: `"Harshitha Tex Website" <${process.env.EMAIL_USER}>`,
            to: process.env.NOTIFY_EMAIL,
            replyTo: email || undefined,
            subject: `New website inquiry from ${name || "Website visitor"}`,
            text: `A new inquiry has been submitted through the Harshitha Tex website.

Name: ${name || "Not provided"}
Company: ${company || "Not provided"}
Email: ${email || "Not provided"}
Phone: ${phone || "Not provided"}

Message:
${message || "No message provided"}`
        };

        transporter.sendMail(mailOptions, (mailErr, info) => {
            if (mailErr) {
                console.error("Email Notification Failed:", mailErr.message);
            } else {
                console.log("Inquiry notification email sent:", info.messageId);
            }

            // The inquiry is already saved in MySQL, so return success
            // even if the notification email could not be delivered.
            return res.status(200).json({
                success: true,
                message: "Inquiry Submitted Successfully"
            });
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