const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.use("/api/inquiry", require("./routes"));

app.get("/", (req, res) => {
    res.send("Harshitha Tex Backend is Running with MySQL");
});

app.listen(5000, () => {
    console.log("Server Running on Port 5000");
});