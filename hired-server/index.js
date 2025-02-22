import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import UniversityModel from "./models/University.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import session from "express-session";
import passport from "passport";
import GoogleStrategy from "passport-google-oauth20";
import StudentModel from "./models/Students.js";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";
import { request } from "http";
import { error } from "console";
import JobModel from "./models/Job.js";
import { resumeRoutes } from "./routes/resumeRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const DBURL = process.env.DBURL;
const session_secret = process.env.SECRET_KEY;
const google_client_id = process.env.GOOGLE_CLIENT_ID;
const google_secret_key = process.env.GOOGLE_CLIENT_SECRET;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// middlerwares
// covert the data to json format
app.use(express.json());
app.use(cors({
    origin: "http://localhost:3000", // Allow frontend domain
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"] // Ensure Authorization is allowed
}));
app.use(session({ secret: session_secret, resave: false, saveUninitialized: true }));
app.use(passport.initialize());
app.use(passport.session());
app.use(express.static(path.join(__dirname, "../hired/build")));

// Serialize and Deserialize user
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

passport.use(
  "university",
  new GoogleStrategy(
    {
      clientID: google_client_id,
      clientSecret: google_secret_key,
      callbackURL: "/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await UniversityModel.findOne({
          email: profile.emails[0].value,
        });

        if (!user) {
          user = await UniversityModel.create({
            name: profile.displayName,
            email: profile.emails[0].value,
            googleId: profile.id,
            password: null,
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// Google OAuth Strategy for Student
passport.use(
  "student",
  new GoogleStrategy(
    {
      clientID: google_client_id,
      clientSecret: google_secret_key,
      callbackURL: "/student/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await StudentModel.findOne({
          email: profile.emails[0].value,
        });

        if (!user) {
          user = await StudentModel.create({
            name: profile.displayName,
            email: profile.emails[0].value,
            googleId: profile.id,
            password: null,
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// Middleware for authentication
const verifyToken = (req, res, next) => {
    console.log("Headers received:", req.headers); // Debugging

    let token = req.headers["authorization"];

    console.log("Extracted Token:", token); // Debugging

    if (!token || !token.startsWith("Bearer ")) {
        return res.status(403).json({ message: "Access denied, no token provided" });
    }

    token = token.split(" ")[1]; // Extract token after "Bearer "

    jwt.verify(token, process.env.SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: "Invalid token" });
        }
        req.user = decoded;
        next();
    });
};


// create connection
mongoose
  .connect(DBURL)
  .then(() => {
    console.log("Connected to MongoDB successfully!");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

// logic to send email
var transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASSWORD,
  },
});

// Google Auth Route
app.get(
  "/auth/google",
  passport.authenticate("university", { scope: ["profile", "email"] })
);

app.get(
  "/student/auth/google",
  passport.authenticate("student", { scope: ["profile", "email"] })
);

app.get('/auth/google/callback', 
    passport.authenticate('university', { failureRedirect: '/' }),
    async (req, res) => {
        console.log("User from Google Auth:", req.user);
        if (!req.user) {
            return res.status(401).json({ message: "Google authentication failed" });
        }
        // Generate JWT token
        const token = jwt.sign({ id: req.user._id, email: req.user.email }, process.env.SECRET_KEY, { expiresIn: "1h" });
        res.redirect(`http://localhost:3000/dashboard?token=${token}`);
    }  
);

app.get('/student/auth/google/callback',
    passport.authenticate('student', { failureRedirect: '/' }),
    async (req, res) => {
        console.log("User from Google Auth:", req.user);
        if (!req.user) {
            return res.status(401).json({ message: "Google authentication failed" });
        }
        // Generate JWT token
        const token = jwt.sign({ id: req.user._id, email: req.user.email }, process.env.SECRET_KEY, { expiresIn: "1h" });
        res.redirect(`http://localhost:3000/dashboard?token=${token}/`);
    }
  );
  
// Add a 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});
    async (req, res) => {
        console.log("User from Google Auth:", req.user);
        if (!req.user) {
            return res.status(401).json({ message: "Google authentication failed" });
        }
        // Generate JWT token
        const token = jwt.sign({ id: req.user._id, email: req.user.email }, process.env.SECRET_KEY, { expiresIn: "1h" });
        res.redirect(`http://localhost:3000/dashboard?token=${token}/`);
    }
    // Generate JWT token
    const token = jwt.sign(
      { id: req.user._id, email: req.user.email },
      process.env.SECRET_KEY,
      { expiresIn: "1h" }
    );
    res.redirect(`http://localhost:3001/dashboard?token=${token}`);
  }
);

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../hired/build", "index.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "../hired/build", "index.html"));
});

app.get("/signup", (req, res) => {
  res.sendFile(path.join(__dirname, "../hired/build", "index.html"));
});

app.get("/reset-password", verifyToken, (req, res) => {
  res.sendFile(path.join(__dirname, "../hired/build", "index.html"));
});

app.post("/reset-password", async (req, res) => {
  const token = req.body.token || req.query.token;
  const { newPassword } = req.body;

  if (!token) {
    return res.status(400).json({ message: "Token is required" });
  }

  try {
    // Verify the token
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    const userEmail = decoded.email;

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the password in the database
    await StudentModel.findOneAndUpdate(
      { email: userEmail },
      { password: hashedPassword }
    );

    res.json({ message: "Password has been reset successfully!" });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(400).json({ message: "Invalid or expired token" });
  }
});

app.get("/forget-password", (req, res) => {
  res.sendFile(path.join(__dirname, "../hired/build", "index.html"));
});

app.post("/forget-password", async (req, res) => {
    const {email} = req.body;
    console.log(email)
    try{
        const student = await StudentModel.findOne({email: email});
        if(!student){
            return res.status(404).json({
                message: "The email ID is not registered with us!"
            });
        }

        const token = jwt.sign({
            email: student.email
        }, process.env.SECRET_KEY, {expiresIn: "15m"});

        // sending an email logic
        var mailOptions = {
            from: process.env.EMAIL,
            to: email,
            subject: 'OTP for password reset',
            text: `You can reset the password at http://localhost:3000/reset-password?token=${token}`
        };

        transporter.sendMail(mailOptions, function(error, info){
            if(error){
                console.log(error);
            } else {
                res.status(200).json({
                    message: "A recovery email has been sent to your email."
                });
            }
        }); 
    } catch (error) {
        console.log("Error in password:", error);
        res.status(500).json({
            message: "Internal Server Error"
        })
    }

    const token = jwt.sign(
      {
        email: student.email,
      },
      process.env.SECRET_KEY,
      { expiresIn: "15m" }
    );

    // sending an email logic
    var mailOptions = {
      from: process.env.EMAIL,
      to: email,
      subject: "OTP for password reset",
      text: `You can reset the password at http://localhost:3001/reset-password?token=${token}`,
    };

    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.log(error);
      } else {
        res.status(200).json({
          message: "A recovery email has been sent to your email.",
        });
      }
    });
  } catch (error) {
    console.log("Error in password:", error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

app.get("/resetpassword", verifyToken, (req, res) => {
  res.sendFile(path.join(__dirname, "../hired/build", "index.html"));
});

app.post("/resetpassword", async (req, res) => {
  const token = req.body.token || req.query.token;
  const { newPassword } = req.body;

  if (!token) {
    return res.status(400).json({ message: "Token is required" });
  }

  try {
    // Verify the token
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    const userEmail = decoded.email;

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the password in the database
    await UniversityModel.findOneAndUpdate(
      { email: userEmail },
      { password: hashedPassword }
    );

    res.json({ message: "Password has been reset successfully!" });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(400).json({ message: "Invalid or expired token" });
  }
});
app.post("/university-reset-password", async (req, res) => {
    const {email} = req.body;
    try{
        const user = await UniversityModel.findOne({email: email});
        if(!user){
            return res.status(404).json({
                message: "The email ID is not registered with us!"
            });
        }

        const token = jwt.sign({
            email: user.email
        }, process.env.SECRET_KEY, {expiresIn: "15m"});

        // sending an email logic
        var mailOptions = {
            from: process.env.EMAIL,
            to: email,
            subject: 'Link for reset password',
            text: `You can reset the password at http://localhost:3000/resetpassword?token=${token}`
        };

        transporter.sendMail(mailOptions, function(error, info){
            if(error){
                console.log(error);
            } else {
                res.status(200).json({
                    message: "A recovery code has been sent to your email."
                });
            }
        }); 
    } catch (error) {
        console.log("Error in password:", error);
        res.status(500).json({
            message: "Internal Server Error"
        })
    }

    const token = jwt.sign(
      {
        email: user.email,
      },
      process.env.SECRET_KEY,
      { expiresIn: "15m" }
    );

    // sending an email logic
    var mailOptions = {
      from: process.env.EMAIL,
      to: email,
      subject: "Link for reset password",
      text: `You can reset the password at http://localhost:3001/resetpassword?token=${token}`,
    };

    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.log(error);
      } else {
        res.status(200).json({
          message: "A recovery code has been sent to your email.",
        });
      }
    });
  } catch (error) {
    console.log("Error in password:", error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

app.get("/dashboard", verifyToken, (req, res) => {
  res.sendFile(path.join(__dirname, "../hired/build", "index.html"));
});

app.post("/university-signup", async (req, res) => {
    try {
        const {name, email, password, universityId} = req.body;

        const isAlreadyRegistered = await UniversityModel.findOne({ email });
        if(isAlreadyRegistered){
            return res.status(400).json({
                message: "Email already registered!"
            });
        }

        // Hash Password before saving
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // const university = await UniversityModel.create(req.body);

        const university = new UniversityModel({name, email, password: hashedPassword , university:universityId});
        await university.save();

        // Generate JWT token for the newly registered university
        const token = jwt.sign(
            { id: university._id, email: university.email },
            process.env.SECRET_KEY, // Ensure SECRET_KEY is set in your .env file
            { expiresIn: "1h" }
        );

        res.json({ 
            message: "University registered successfully!", 
            university, 
            token 
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error signing up", error: err.message });
    }
});

// University Login (Verify password using bcrypt)
app.post("/university-login", async (req, res) => {
    const { email, password } = req.body;

  try {
    const user = await UniversityModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Compare entered password with hashed password in DB
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("Password is not matching!");
      return res.status(401).json({ message: "Incorrect password" });
    }

    console.log("Password is matching!");

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.SECRET_KEY,
      {
        expiresIn: "1h",
      }
    );
    res.json({ message: "Login successful", token, user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

app.get('/universities', async (req, res) => {
  try {
      const universities = await UniversityModel.find({}, 'name'); // Fetch only name and id (implicitly)
      const universitiesWithId = universities.map(university => ({
          id: university._id,  // Mongoose uses _id by default
          name: university.name,
      }));
      res.json(universitiesWithId);
  } catch (error) {
      console.error("Error fetching universities:", error);
      res.status(500).json({ message: 'Failed to fetch universities' });
  }
});

app.post("/student-signup", async (req, res) => {
  try {
    // const name = req.body.name;
    // const password = req.body.password;
    // const email = req.body.email;

    const {name, password, email, universityId} = req.body;

    const isAlreadyRegistered = await StudentModel.findOne({ email });

    if (isAlreadyRegistered) {
      return res.status(400).json({
        message: "Email already registered!",
      });
    }

    // Find the university by ID (using universityId)
    const university = await UniversityModel.findById(universityId);
    console.log("Found university:", university);

    if (!university) {
      return res.status(400).json({
        message: "University not found!",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const student = new StudentModel({
      name,
      email,
      password: hashedPassword,
      university: university._id, // Referencing the _id from database now
    });

    await student.save();

    const token = jwt.sign(
      {
        id: student._id,
        email: student.email,
      },
      process.env.SECRET_KEY,
      {
        expiresIn: "1h",
      }
    );

    res.json({
      message: "Student registered successfully!",
      student,
      token,
    });
  } catch (err) {
    console.error(err); // Use console.error for errors
    res.status(500).json({
      message: "Error signing up",
      error: err.message,
    });
  }
});

app.post("/student-login", async (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  try {
    const user = await StudentModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("Password is not matching!");
      return res.status(401).json({ message: "Incorrect password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.SECRET_KEY,
      {
        expiresIn: "1h",
      }
    );

    res.json({ message: "Login successful", token, user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET all jobs (Protected Route)
app.get("/jobs", verifyToken, async (req, res) => {
  try {
    const jobs = await JobModel.find();
    res.json(jobs);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Error fetching jobs", error: err.message });
  }
});

// GET a specific job by ID (Protected Route)
app.get("/jobs/:id", verifyToken, async (req, res) => {
  try {
    const job = await JobModel.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json(job);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching job", error: err.message });
  }
});

app.post("/createjobs", verifyToken, async (req, res) => {
  try {
    const { universityName, ...jobDetails } = req.body;

    let universityId = null;  // Initialize universityId to null

    if (universityName) {  // Only look up the university if a name is provided
      const university = await UniversityModel.findOne({ name: universityName });

      if (!university) {
        return res.status(400).json({ message: "University not found!" });
      }

      universityId = university._id;
    }

    const newJob = new JobModel({
      ...jobDetails,
      university: universityId,  // universityId will be null if no universityName
    });

    const savedJob = await newJob.save();
    res
      .status(201)
      .json({ message: "Job created successfully", job: savedJob });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Error creating job", error: err.message });
  }
});

// PUT (Update) a job (Protected Route)
app.put("/jobs/:id", verifyToken, async (req, res) => {
  try {
    const updatedJob = await JobModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedJob) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json({ message: "Job updated successfully", job: updatedJob });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating job", error: err.message });
  }
});

// DELETE a job (Protected Route)
app.delete("/jobs/:id", verifyToken, async (req, res) => {
  try {
    const deletedJob = await JobModel.findByIdAndDelete(req.params.id);
    if (!deletedJob) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json({ message: "Job deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting job", error: err.message });
  }
});

// Get jobs from the students university
app.get("/student/jobs", verifyToken, async (req, res) => {
  try {
    const studentId = req.user.id; // Assuming your auth middleware puts the student ID in req.user
    console.log(studentId)
    const student = await StudentModel.findById(studentId).populate(
      "university"
    ); // Find the student and populate the university

    console.log(student)

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (!student.university) {
      return res
        .status(400)
        .json({ message: "Student is not associated with any university" });
    }

    const universityId = student.university._id; // Get the university ID from the student
    console.log(universityId)

    const jobs = await JobModel.find({ university: universityId }); // Find jobs for that university

    console.log("Jobs found:", jobs);

    res.json(jobs);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching jobs", error: error.message });
  }
});

// Logout
app.get("/logout", (req, res) => {
  req.logout(() => {
    res.redirect("/");
  });
});


// Resume Routes
app.use("/resumes", resumeRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}.`);
});
