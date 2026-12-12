const mongoose = require("mongoose");

let isConnected = false;
let connectionPromise = null;

const connectDB = async () => {
  if (isConnected && mongoose.connection.readyState === 1) {
    return;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const mongoUri = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/cIn";
  connectionPromise = mongoose
    .connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    })
    .then((db) => {
      isConnected = db.connections[0].readyState === 1;
      console.log("MongoDB connected successfully!");
      return db;
    })
    .catch((error) => {
      isConnected = false;
      console.error("MongoDB connection error:", error.message);
      throw error;
    })
    .finally(() => {
      connectionPromise = null;
    });

  return connectionPromise;
};

module.exports = connectDB;
