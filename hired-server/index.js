import express from "express";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors());

app.post("/university-signup", (req, res) => {

});

app.post("/university-login", (req, res) => {
    
});

app.post("/student-signup", (req, res) => {

});

app.post("/student-login", (req, res) => {
    
});

app.listen(3001, () => {
    console.log("Server is running on 3001")
});