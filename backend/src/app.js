const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
require("dotenv").config();

const healthRoutes = require("./routes/health");
const meetingRoutes = require("./routes/meetingRoutes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Allow requests from your frontend
app.use(cors());

app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve generated PDF reports
app.use(
  "/meeting/reports",
  express.static(path.join(__dirname, "../reports"))
);

// Routes
app.use("/health", healthRoutes);
app.use("/meeting", meetingRoutes);

// 404 handler
app.use(notFound);

// Centralized error handler
app.use(errorHandler);

module.exports = app;