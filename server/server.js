const express = require("express");
const bodyParser = require("body-parser");
const mysql = require("mysql");
const path = require("path");

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Serve frontend files (IMPORTANT)
app.use(express.static(path.join(__dirname, "../client")));

// MySQL connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "safevoice"
});

// Connect DB
db.connect((err) => {
    if (err) {
        console.log("❌ DB Error:", err);
    } else {
        console.log("✅ DB Connected");
    }
});

// Home route (fixes Cannot GET /)
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../client/index.html"));
});

// Complaint submit route
app.post("/complaint", (req, res) => {
    const { name, contact, category, description, date, location } = req.body;

    const complaintId = "SV" + Date.now();

    const sql = `
        INSERT INTO complaints 
        (complaint_id, name, contact, category, description, date, location, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [complaintId, name, contact, category, description, date, location, "Pending"],
        (err) => {
            if (err) {
                console.log(err);
                return res.send("Error submitting complaint");
            }

            console.log("Saved:", complaintId);

            res.redirect("/success.html?id=" + complaintId);
        }
    );
});

app.get("/track/:id", (req, res) => {
    const id = req.params.id;

    db.query(
        "SELECT * FROM complaints WHERE complaint_id = ?",
        [id],
        (err, result) => {
            if (err) return res.send("Error");

            if (result.length === 0) {
                return res.send("Not found");
            }

            res.json(result[0]);
        }
    );
});

app.post("/register", (req, res) => {
    const { name, email, phone, password } = req.body;

    const sql = `
        INSERT INTO users (name, email, phone, password)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [name, email, phone, password], (err) => {
        if (err) {
            console.log(err);
            return res.send("Register error");
        }

        res.redirect("/login.html");
    });
});

app.post("/login", (req, res) => {
    const { email, password } = req.body;

    const sql = `
        SELECT * FROM users 
        WHERE email = ? AND password = ?
    `;

    db.query(sql, [email, password], (err, result) => {
        if (err) {
            console.log(err);
            return res.send("Login error");
        }

        if (result.length > 0) {
            res.redirect("/");
        } else {
            res.send("Invalid login");
        }
    });
});

app.get("/track/:id", (req, res) => {
    const id = req.params.id;

    const sql = "SELECT * FROM complaints WHERE complaint_id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.log(err);
            return res.send("Error");
        }

        if (result.length === 0) {
            return res.send("Complaint not found");
        }

        res.json(result[0]);
    });
});

// Start server
app.listen(3000, () => {
    console.log("🚀 Server running on http://localhost:3000");
});