
const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const cors = require("cors");
const cookieParser = require("cookie-parser");

// Load environment variables
dotenv.config({
  path: path.join(__dirname, ".env"),
});

// Database connection
const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const providerRoutes = require("./routes/providerRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const hospitalRoutes = require("./routes/hospitalRoutes");
const patientReviewRoutes = require("./routes/patientReviewRoutes");
const specialityRoutes = require("./routes/specialityRoutes");

const app = express();

// =====================================
// 1. CORS CONFIGURATION
// =====================================

const allowedOrigins = [
  "https://vegapast.online",
  "https://www.vegapast.online",
  "http://localhost:5173",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without an Origin header
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// =====================================
// 2. MIDDLEWARE
// =====================================

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

// =====================================
// 3. DATABASE CONNECTION
// =====================================

// Connect to MongoDB before handling requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB Connection Error:", error);
    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// =====================================
// 4. API ROUTES
// =====================================

app.use("/api/auth", authRoutes);

app.use("/api/provider", providerRoutes);

app.use("/api/doctor-hospital", providerRoutes);

app.use("/api/appointments", appointmentRoutes);

app.use("/api/doctors", doctorRoutes);

app.use("/api/hospitals", hospitalRoutes);

app.use("/api/patient-reviews", patientReviewRoutes);

app.use("/api/blogs", patientReviewRoutes);

app.use("/api/specialities", specialityRoutes);

app.use("/api", authRoutes);

// =====================================
// 5. HEALTH CHECK
// =====================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "OK",
    message: "VegaPast Backend is running",
    timestamp: new Date().toISOString(),
  });
});

// =====================================
// 6. 404 HANDLER
// =====================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// =====================================
// 7. GLOBAL ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// =====================================
// 8. SERVER CONFIGURATION
// =====================================

// Vercel handles the serverless HTTP listener.
// For local development, start Express normally.

const PORT = process.env.PORT || 8080;

if (
  require.main === module &&
  !process.env.VERCEL &&
  process.env.NODE_ENV !== "test"
) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Failed to start server:", err.message);
      process.exit(1);
    });
}

// Export Express app for Vercel
module.exports = app;
