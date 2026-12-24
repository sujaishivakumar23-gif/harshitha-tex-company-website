const express = require("express");
const router = express.Router();
const db = require("./db");
const nodemailer = require("nodemailer");
const dns = require("node:dns");

// Prefer IPv4 because the Render logs show Gmail IPv6 is unreachable.
dns.setDefaultResultOrder("ipv4first");

// Gmail SMTP using port 587 with STARTTLS.
const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        minVersion: "TLSv1.2"
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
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

        // Respond immediately after the inquiry is safely saved.
        res.status(200).json({
            success: true,
            message: "Inquiry Submitted Successfully"
        });

        // Send the email separately so SMTP cannot keep the form loading.
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.NOTIFY_EMAIL) {
            console.error("Email notification skipped: email environment variables are missing.");
            return;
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
