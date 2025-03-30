import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const DBURL = process.env.DBURL;

const connectDB = async () => {
  try {
    await mongoose.connect(DBURL);
    console.log("Connected to MongoDB successfully!");
  } catch (error) {
    console.error("MongoDB connection error:", error);
  }
};

export default connectDB;
