import request from "supertest";
import express from "express";
import {
  getLinkedinProfile,
  resumeScore,
  getResumeATS,
  setOpenAI
} from "../controllers/resumeController.js";

import axios from "axios";
import { jest } from "@jest/globals";
import fs from "fs";
import latex from "node-latex";

jest.mock("axios");
jest.mock("fs");
jest.mock("node-latex");

const app = express();
app.use(express.json());
app.get("/profile", getLinkedinProfile);
app.post("/score", resumeScore);
app.get("/ats", getResumeATS);

let mockOpenAI;

beforeAll(() => {
  mockOpenAI = {
    chat: {
      completions: {
        create: jest.fn((args) => {
          if (args.messages[1].content.includes("ATS score")) {
            return Promise.resolve({
              choices: [
                {
                  message: {
                    content: "85\n\nReport: Improve your experience section",
                  },
                },
              ],
            });
          }

          return Promise.resolve({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    Name: "John Doe",
                    Email: "john@example.com",
                    Phone: "+1 123-456-7890",
                    LinkedIn: "linkedin.com/in/johndoe",
                    Location: "New York",
                    Summary: "Experienced software engineer...",
                    Education: [],
                    Experience: [],
                    Projects: [],
                    Skills: ["Node.js"]
                  }),
                },
              },
            ],
          });
        }),
      },
    },
  };

  setOpenAI(mockOpenAI);
});

beforeEach(() => {
  jest.clearAllMocks();
});

// ✅ LinkedIn Profile tests
describe("GET /profile", () => {
  it("should return LinkedIn profile data", async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        public_identifier: "test-profile",
        full_name: "Test User",
        occupation: "Intern at Test Inc"
      }
    });

    const res = await request(app).get("/profile").send({ linkedin: "test" });
    expect(res.status).toBe(200);
    expect(res.body.public_identifier).toBe("test-profile");
  });

  it("should return 500 on LinkedIn API error", async () => {
    axios.get.mockRejectedValueOnce(new Error("Profile not found"));
    const res = await request(app).get("/profile").send({ linkedin: "invalid" });

    expect(res.status).toBe(500);
    expect(res.body.message).toBe("Profile not found");
  });
});



// ✅ Resume Score tests
describe("POST /score", () => {
  it("should return resume score and report", async () => {
    const res = await request(app).post("/score").send({
      resume: "Sample resume content"
    });

    expect(res.status).toBe(200);
    expect(res.body.score).toBe("85");
    expect(res.body.report).toContain("Improve your experience section");
  });
});

// ✅ ATS Route
describe("GET /ats", () => {
  it("should return ATS key from environment", async () => {
    process.env.ATS_KEY = "test-key";
    const res = await request(app).get("/ats");
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toContain("ATS endpoint works");
  });

  it("should fallback to default ATS key", async () => {
    delete process.env.ATS_KEY;
    const res = await request(app).get("/ats");
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toContain("ATS endpoint works");
  });
});
