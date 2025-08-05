const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcrypt");
const { isAuthenticated, isAdmin } = require("../middlewares/authMiddleware");

// 🔹 Check if the user is logged in and return session data
router.get("/check-session", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: "Not logged in." });
    }

    res.json({ user: req.session.user });
});

// 🔹 Register a new user (Admins only)
router.post("/register", async (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
            [name, email, hashedPassword, role || "user"]
        );
        res.status(201).json({ message: "User registered successfully" });

    } catch (error) {
        res.status(500).json({ message: "Registration failed" });
    }
});

// 🔹 User login
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const [results] = await db.query("SELECT * FROM users WHERE email = ?", [email]);

        if (results.length === 0) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        res.json({ message: "Login successful", user: req.session.user });

    } catch (error) {
        res.status(500).json({ message: "Login failed" });
    }
});

// 🔹 User logout
router.post("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.status(500).json({ message: "Logout failed" });
        res.json({ message: "Logged out successfully" });
    });
});
// GET /api/users/names
router.get("/names", isAuthenticated, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT name FROM users");
    res.json(rows.map(row => row.name));
  } catch (err) {
    console.error("❌ Error fetching names:", err);
    res.status(500).json({ message: "Failed to fetch names" });
  }
});


module.exports = router;