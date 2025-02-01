import express from "express";
import cors from "cors";
import dotenv from 'dotenv';
import mongoose from "mongoose";
import UniversityModel from "./models/University.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;
const DBURL = process.env.DBURL;

// middlerwares
// covert the data to json format
app.use(express.json());
app.use(cors());

// create connection
mongoose.connect(DBURL)
  .then(() => {
    console.log("Connected to MongoDB successfully!");
  })
  .catch(err => {
    console.error("MongoDB connection error:", err);
  });

app.post("/university-signup", (req, res) => {
    UniversityModel.create(req.body)
    .then(universities => res.json(universities))
    .catch(err => res.json(err))
});

app.post("/university-login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await UniversityModel.findOne({ email });
        if (!user) {
            return res.json("The user is not found");
        }

        if (user.password === password) {
            return res.json("Success");
        } else {
            return res.json("The password is incorrect");
        }
    } catch (err) {
        console.error(err);
        return res.status(500).json("Internal server error");
    }
});

app.post("/student-signup", (req, res) => {

});

app.post("/student-login", (req, res) => {
    
});

app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}.`)
});