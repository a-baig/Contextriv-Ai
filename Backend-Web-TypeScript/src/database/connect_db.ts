import mongoose from "mongoose";

const handle_database_connection = async () => {
  try {
    const MONGO_URI = process.env.MONGODB_URI;
    const DATABASE_NAME = process.env.DB_NAME;
    if (!MONGO_URI || !DATABASE_NAME) {
      throw new Error("Environment variables MONGO_URI and DB_NAME must be defined");
    }

    await mongoose.connect(MONGO_URI + DATABASE_NAME);
    console.log("✅ MongoDB connected successfully");

  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1); // Stop server if DB connection fails
  }
};

export default handle_database_connection;
