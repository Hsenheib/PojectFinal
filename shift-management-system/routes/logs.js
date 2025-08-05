const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { isAuthenticated, isAdmin } = require("../middlewares/authMiddleware");

// 🔹 Get all logs (Admins see all, users see only their logs)
router.get("/", isAuthenticated, async (req, res) => {
  try {
    let query = `
      SELECT logs.*, users.name AS user_name
      FROM logs
      JOIN users ON users.id = logs.user_id
    `;
    let params = [];

    if (req.session.user.role !== "admin") {
      query += " WHERE logs.user_id = ?";
      params = [req.session.user.id];
    }

    const [results] = await db.query(query, params);
    res.json(results);
  } catch (err) {
    console.error("❌ Error fetching logs:", err);
    res.status(500).json({ message: "Error fetching logs" });
  }
});

// 🔹 Add or Update a shift
router.post("/add-shift", isAuthenticated, async (req, res) => {
  const { sunday, monday, tuesday, wednesday, thursday } = req.body;
  const user_id = req.session.user.id;

  try {
    const [existing] = await db.query("SELECT * FROM logs WHERE user_id = ?", [user_id]);

    if (existing.length > 0) {
      await db.query(
        `UPDATE logs SET sunday = ?, monday = ?, tuesday = ?, wednesday = ?, thursday = ?, created_at = CURRENT_TIMESTAMP, is_finalized = 0 WHERE user_id = ?`,
        [sunday, monday, tuesday, wednesday, thursday, user_id]
      );
    } else {
      await db.query(
        `INSERT INTO logs (user_id, sunday, monday, tuesday, wednesday, thursday, is_finalized)
         VALUES (?, ?, ?, ?, ?, ?, 0)`,
        [user_id, sunday, monday, tuesday, wednesday, thursday]
      );
    }

    res.json({ message: "✅ Shift log saved successfully!" });
  } catch (error) {
    console.error("❌ Failed to save shift log:", error);
    res.status(500).json({ message: "Failed to save shift log" });
  }
});

// 🔹 Finalize shifts (Admin only)
router.put("/finalize/:id", isAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query(`UPDATE logs SET is_finalized = 1 WHERE id = ?`, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Log not found." });
    }
    res.json({ message: "✅ Shift finalized." });
  } catch (err) {
    console.error("❌ Finalize error:", err);
    res.status(500).json({ message: "Failed to finalize log" });
  }
});

// 🔹 My finalized schedule (for user)
router.get("/my-schedule", isAuthenticated, async (req, res) => {
  try {
    const userId = req.session.user.id;
    const [logs] = await db.query(
      `SELECT * FROM logs 
       WHERE user_id = ? AND is_finalized = 1 
       ORDER BY created_at DESC LIMIT 1`,
      [userId]
    );

    if (logs.length === 0) {
      return res.json({ message: "Schedule not yet finalized.", schedule: null });
    }

    res.json({ schedule: logs[0] });
  } catch (err) {
    console.error("❌ My Schedule Error:", err);
    res.status(500).json({ error: "Failed to fetch your schedule." });
  }
});

// 🔹 Get a specific log by ID
router.get("/:id", isAuthenticated, async (req, res) => {
  const { id } = req.params;

  try {
    const query = `
      SELECT logs.id, logs.sunday, logs.monday, logs.tuesday, logs.wednesday, logs.thursday, logs.created_at
      FROM logs
      WHERE logs.id = ?
    `;
    const [results] = await db.query(query, [id]);

    if (results.length === 0) {
      return res.status(404).json({ message: "Log not found or unauthorized access." });
    }

    res.json(results[0]);
  } catch (err) {
    console.error("❌ Error fetching log:", err);
    res.status(500).json({ message: "Error fetching log" });
  }
});

// 🔹 Update an existing log
router.put("/:id", isAuthenticated, async (req, res) => {
  const { id } = req.params;
  const { sunday, monday, tuesday, wednesday, thursday } = req.body;

  try {
    const [result] = await db.query(
      `UPDATE logs SET sunday = ?, monday = ?, tuesday = ?, wednesday = ?, thursday = ?, is_finalized = 0 WHERE id = ?`,
      [sunday, monday, tuesday, wednesday, thursday, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Log not found or no changes made." });
    }

    res.json({ message: "✅ Log updated successfully!" });
  } catch (err) {
    console.error("❌ Error updating log:", err);
    res.status(500).json({ message: "Error updating log" });
  }
});

// 🔹 Delete a log
router.delete("/:id", isAuthenticated, async (req, res) => {
  const { id } = req.params;

  try {
    let query = "DELETE FROM logs WHERE id = ?";
    let params = [id];

    if (req.session.user.role !== "admin") {
      query += " AND user_id = ?";
      params.push(req.session.user.id);
    }

    const [result] = await db.query(query, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Log not found or unauthorized action." });
    }

    res.json({ message: "✅ Log deleted successfully!" });
  } catch (err) {
    console.error("❌ Error deleting log:", err);
    res.status(500).json({ message: "Error deleting log" });
  }
});

module.exports = router;
