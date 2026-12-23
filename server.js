
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Admin authentication
const adminAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Basic ")) {
        res.setHeader(
            "WWW-Authenticate",
            'Basic realm="Harshitha Tex Admin"'
        );

        return res.status(401).send("Admin login required");
    }

    const credentials = Buffer.from(
        authHeader.split(" ")[1],
        "base64"
    ).toString();

    const separator = credentials.indexOf(":");

    if (separator === -1) {
        return res.status(401).send("Invalid credentials");
    }

    const username = credentials.slice(0, separator);
    const password = credentials.slice(separator + 1);

    if (
        username !== process.env.ADMIN_USERNAME ||
        password !== process.env.ADMIN_PASSWORD
    ) {
        return res.status(401).send("Invalid credentials");
    }

    next();
};

// Protect admin inquiry operations
app.use("/api/inquiry/all", adminAuth);
app.delete("/api/inquiry/:id", adminAuth);

// Inquiry routes
app.use("/api/inquiry", require("./routes"));

// Backend status
app.get("/", (req, res) => {
    res.send("Harshitha Tex Backend is Running with MySQL");
});

// Server port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server Running on Port ${PORT}`);
});
