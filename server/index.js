const express = require("express");
const mysql = require("mysql");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = "safevoice_secret";

// DB connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "safevoice"
});

// REGISTER
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users(name,email,password) VALUES (?,?,?)",
    [name, email, hash],
    (err) => {
      if (err) return res.send(err);
      res.send("Registered successfully");
    }
  );
});

// LOGIN
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email=?", [email], async (err, result) => {
    if (result.length === 0) return res.send("User not found");

    const user = result[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) return res.send("Wrong password");

    const token = jwt.sign({ id: user.id }, SECRET);
    res.json({ token });
  });
});

// SAVE COMPLAINT
app.post("/complaint", (req, res) => {
  const { name, contact, category, description, date, location } = req.body;

  db.query(
    "INSERT INTO complaints(name,contact,category,description,date,location) VALUES (?,?,?,?,?,?)",
    [name, contact, category, description, date, location],
    (err) => {
      if (err) return res.send(err);
      res.send("Complaint submitted successfully");
    }
  );
});

// GET ALL (ADMIN)
app.get("/complaints", (req, res) => {
  db.query("SELECT * FROM complaints", (err, result) => {
    res.json(result);
  });
});

app.listen(5000, () => console.log("Server running on port 5000"));