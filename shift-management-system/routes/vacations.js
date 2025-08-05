const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../config/db");
const { isAuthenticated, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

// Ensure uploads/ directory exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}${ext}`);
  },
});
const upload = multer({ storage });

// Optional image upload middleware
const uploadIfPresent = (req, res, next) => {
  upload.single("image")(req, res, function (err) {
    if (err) {
      console.error("❌ Multer error:", err);
      return res.status(400).json({ error: "Invalid image upload." });
    }
    next();
  });
};

// POST /api/vacation
router.post("/", uploadIfPresent, async (req, res) => {
  const { name, reason, replacement, replacementName } = req.body;
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

  if (!name || !reason || !replacement) {
    return res.status(400).json({ error: "Name, reason, and replacement are required." });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO vacations (name, reason, imageUrl, replacement, replacementName, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [name, reason, imageUrl, replacement, replacementName || null]
    );

    res.status(200).json({
      id: result.insertId,
      name,
      reason,
      imageUrl,
      replacement,
      replacementName,
      status: "pending",
    });
  } catch (err) {
    console.error("❌ Insert Error:", err);
    res.status(500).json({ error: "Database error." });
  }
});

// GET all vacation requests (admin)
router.get("/", isAdmin, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM vacations ORDER BY created_at DESC");
    res.status(200).json(rows);
  } catch (err) {
    console.error("❌ Fetch Error:", err);
    res.status(500).json({ error: "Failed to fetch data." });
  }
});

// GET current user's requests
router.get("/user", isAuthenticated, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM vacations WHERE name = ?", [req.session.user.name]);
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch vacation requests." });
  }
});

// DELETE vacation request
router.delete("/:id", isAuthenticated, async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM vacations WHERE id = ?", [id]);
    res.status(200).json({ message: "Vacation request deleted." });
  } catch (err) {
    console.error("❌ Delete Error:", err);
    res.status(500).json({ error: "Failed to delete request." });
  }
});

// UPDATE status + rejection_reason
router.put("/:id/status", isAdmin, async (req, res) => {
  const { id } = req.params;
  const { status, rejection_reason } = req.body;

  if (!["approved", "rejected", "pending"].includes(status)) {
    return res.status(400).json({ error: "Invalid status value." });
  }

  try {
    const [result] = await db.query(
      `UPDATE vacations SET status = ?, rejection_reason = ? WHERE id = ?`,
      [status, status === "rejected" ? rejection_reason || null : null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Vacation request not found." });
    }

    res.status(200).json({ message: "Status updated successfully." });
  } catch (err) {
    console.error("❌ Update status error:", err);
    res.status(500).json({ message: "Failed to update status." });
  }
});

module.exports = router;
