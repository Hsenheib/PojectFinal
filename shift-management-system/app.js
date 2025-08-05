const express = require("express");
const session = require("express-session");
const cors = require("cors");
const dotenv = require("dotenv");
const cron = require("node-cron");
const db = require("./config/db"); // مهم للوصول لقاعدة البيانات

const userRoutes = require("./routes/users");
const logRoutes = require("./routes/logs");
const vacationRoutes = require("./routes/vacations");

dotenv.config();
const app = express();

// Middleware
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true }
}));

// Routes
app.use("/api/users", userRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/vacation", vacationRoutes);

// ✅ Cron Job: Reset logs every Friday at 00:01
cron.schedule("1 0 * * 5", async () => {
    try {
        await db.query(`
            UPDATE logs 
            SET sunday = 'Off', monday = 'Off', tuesday = 'Off',
                wednesday = 'Off', thursday = 'Off',
                created_at = CURRENT_TIMESTAMP
        `);
        console.log("✅ Logs reset successfully on Friday.");
    } catch (err) {
        console.error("❌ Failed to reset logs:", err);
    }
});

// Start Server
const PORT = process.env.PORT || 8801;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
