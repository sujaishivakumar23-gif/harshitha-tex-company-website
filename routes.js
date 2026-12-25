const express = require("express");
const router = express.Router();
const db = require("./db");

// Send inquiry notifications through Resend's HTTPS API.
// Node.js 18+ provides the built-in fetch function.
async function sendInquiryNotification({ name, company, email, phone, message }) {
    if (!process.env.RESEND_API_KEY || !process.env.NOTIFY_EMAIL) {
        console.error("Email notification skipped: RESEND_API_KEY or NOTIFY_EMAIL is missing.");
        return;
    }

    const emailPayload = {
        from: process.env.EMAIL_FROM || "Harshitha Tex Website <website@harshithatex.com>",
        to: [process.env.NOTIFY_EMAIL],
        subject: `New website inquiry from ${name || "Website visitor"}`,
        text: `A new inquiry has been submitted through the Harshitha Tex website.\n\nName: ${name || "Not provided"}\nCompany: ${company || "Not provided"}\nEmail: ${email || "Not provided"}\nPhone: ${phone || "Not provided"}\n\nMessage:\n${message || "No message provided"}`
    };

    if (email) {
        emailPayload.reply_to = email;
    }

    try {
        const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(emailPayload)
        });

        const responseBody = await response.json().catch(() => ({}));

        if (!response.ok) {
            console.error("Resend email notification failed:", response.status, responseBody);
            return;
        }

        console.log("Inquiry notification email accepted by Resend:", responseBody.id);
    } catch (error) {
        console.error("Resend email notification request failed:", error.message);
    }
}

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

        // Respond immediately after the inquiry is safely saved.
        res.status(200).json({
            success: true,
            message: "Inquiry Submitted Successfully"
        });

        // Email delivery runs separately and cannot keep the form loading.
        void sendInquiryNotification({ name, company, email, phone, message });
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