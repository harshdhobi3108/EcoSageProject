const mongoose = require("mongoose");

let isConnected = false;

async function connectToDatabase() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in backend .env");
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: "test",
  });

  isConnected = true;

  console.log("MongoDB connected:", mongoose.connection.name);

  return mongoose.connection;
}

module.exports = connectToDatabase;
