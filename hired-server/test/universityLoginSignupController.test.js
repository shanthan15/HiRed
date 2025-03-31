import UniversityModel from "../models/University.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { universitySignup, universityLogin } from "../controllers/universityLoginSignupController.js";

jest.mock("../models/University.js");
jest.mock("bcrypt");
jest.mock("jsonwebtoken");

beforeAll(() => {
  process.env.SECRET_KEY = "test-secret-key";
});

describe("universitySignup Controller", () => {
  const req = {
    body: {
      name: "Test University",
      email: "test@uni.com",
      password: "password123",
    },
  };
  const res = {
    status: jest.fn(() => res),
    json: jest.fn(),
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should register a university successfully", async () => {
    UniversityModel.findOne.mockResolvedValue(null);
    bcrypt.hash.mockResolvedValue("hashedPassword");
    const mockSave = jest.fn().mockResolvedValue();
    UniversityModel.mockImplementationOnce(() => ({
      save: mockSave,
      _id: "1",
      ...req.body,
      password: "hashedPassword",
    }));
    jwt.sign.mockReturnValue("fakeToken");

    await universitySignup(req, res);

    expect(UniversityModel.findOne).toHaveBeenCalledWith({ email: req.body.email });
    expect(bcrypt.hash).toHaveBeenCalledWith(req.body.password, 10);
    expect(UniversityModel).toHaveBeenCalledWith({
      name: req.body.name,
      email: req.body.email,
      password: "hashedPassword",
    });
    expect(mockSave).toHaveBeenCalled();
    expect(jwt.sign).toHaveBeenCalledWith(
      { id: "1", email: req.body.email },
      process.env.SECRET_KEY,
      { expiresIn: "1h" }
    );
    expect(res.json).toHaveBeenCalledWith({
      message: "University registered successfully!",
      university: expect.any(Object),
      token: "fakeToken",
    });
  });

  it("should return 400 if email is already registered", async () => {
    UniversityModel.findOne.mockResolvedValue(true);

    await universitySignup(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Email already registered!" });
  });

  it("should handle server errors during signup", async () => {
    const error = new Error("Database failure");
    UniversityModel.findOne.mockRejectedValue(error);

    await universitySignup(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Error signing up",
      error: error.message,
    });
  });
});

describe("universityLogin Controller", () => {
  const req = {
    body: {
      email: "test@uni.com",
      password: "password123",
    },
  };
  const res = {
    status: jest.fn(() => res),
    json: jest.fn(),
  };
  const mockUser = {
    _id: "1",
    email: req.body.email,
    password: "hashedPassword",
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should login successfully with valid credentials", async () => {
    UniversityModel.findOne.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockReturnValue("fakeToken");

    await universityLogin(req, res);

    expect(UniversityModel.findOne).toHaveBeenCalledWith({ email: req.body.email });
    expect(bcrypt.compare).toHaveBeenCalledWith(req.body.password, mockUser.password);
    expect(jwt.sign).toHaveBeenCalledWith(
      { id: mockUser._id, email: mockUser.email },
      process.env.SECRET_KEY,
      { expiresIn: "1h" }
    );
    expect(res.json).toHaveBeenCalledWith({
      message: "Login successful",
      token: "fakeToken",
      university: mockUser,
    });
  });

  it("should return 404 if user not found", async () => {
    UniversityModel.findOne.mockResolvedValue(null);

    await universityLogin(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
  });

  it("should return 401 for incorrect password", async () => {
    UniversityModel.findOne.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(false);

    await universityLogin(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Incorrect password" });
  });

  it("should handle server errors during login", async () => {
    const error = new Error("Database failure");
    UniversityModel.findOne.mockRejectedValue(error);

    await universityLogin(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: "Internal Server Error" });
  });
});