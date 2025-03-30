import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import UniversityModel from "../models/University.js";
import StudentModel from "../models/Students.js";
import dotenv from "dotenv";

dotenv.config();

// Serialize and Deserialize the user
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

const googleAuth = (UserModel, type) => {
  return new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: type === "university" ? "/auth/google/callback" : "/student/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await UserModel.findOne({ email: profile.emails[0].value });

        if (!user) {
          user = await UserModel.create({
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
  );
};

passport.use("university", googleAuth(UniversityModel, "university"));
passport.use("student", googleAuth(StudentModel, "student"));

export default passport;