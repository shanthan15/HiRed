import request from "supertest";
import express from "express";
import bodyParser from "body-parser";
import RecruiterController from "../controllers/admin/RecruiterController.js";
import RecruiterModel from "../models/Recruiter.js";
import { jest } from '@jest/globals';

// Mock the Recruiter model
jest.mock("../models/Recruiter.js");

const app = express();
app.use(bodyParser.json());
app.use(express.json());

// Mock routes
app.get("/admin/list-recruiters", RecruiterController.ListRecruiters);
app.put("/admin/recruiters/:id", RecruiterController.UpdateRecruiters);
app.delete("/admin/recruiters/:id", RecruiterController.DeleteRecruiters);

describe("RecruiterController", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /admin/list-recruiters", () => {
    it("should return a list of recruiters", async () => {
      const recruiters = [
        { _id: "1", name: "John Doe", email: "john@example.com", company: "TechCorp" },
        { _id: "2", name: "Jane Doe", email: "jane@example.com", company: "WebDev Inc" },
      ];

      RecruiterModel.find.mockResolvedValue(recruiters);

      const res = await request(app).get("/admin/list-recruiters");

      expect(res.status).toBe(200);
      expect(res.body).toEqual(recruiters);
    });

    it("should return an empty array if no recruiters exist", async () => {
      RecruiterModel.find.mockResolvedValue([]);

      const res = await request(app).get("/admin/list-recruiters");

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it("should return a 500 error if fetching recruiters fails", async () => {
      RecruiterModel.find.mockRejectedValue(new Error("Database error"));

      const res = await request(app).get("/admin/list-recruiters");

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ message: "Error fetching Employers" });
    });
  });

  describe("PUT /admin/recruiters/:id", () => {
    it("should update a recruiter successfully", async () => {
      const updatedRecruiter = {
        _id: "1",
        name: "Updated Recruiter",
        email: "updated@recruiter.com",
        company: "UpdatedCorp",
      };

      RecruiterModel.findByIdAndUpdate.mockResolvedValue(updatedRecruiter);

      const res = await request(app)
        .put("/admin/recruiters/1")
        .send({ name: "Updated Recruiter", email: "updated@recruiter.com", company: "UpdatedCorp" });

      expect(res.status).toBe(200);
      expect(res.body).toEqual(updatedRecruiter);
    });

    it("should return 404 if the recruiter is not found", async () => {
      RecruiterModel.findByIdAndUpdate.mockResolvedValue(null);

      const res = await request(app)
        .put("/admin/recruiters/1")
        .send({ name: "Updated Recruiter", email: "updated@recruiter.com", company: "UpdatedCorp" });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: "Recruiter not found" });
    });

    it("should return a 400 error if request body is missing fields", async () => {
      const res = await request(app)
        .put("/admin/recruiters/1")
        .send({ name: "Updated Recruiter" }); // Missing email and company

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: "Invalid request body" });
    });

    it("should return a 500 error if updating the recruiter fails", async () => {
      RecruiterModel.findByIdAndUpdate.mockRejectedValue(new Error("Database error"));

      const res = await request(app)
        .put("/admin/recruiters/1")
        .send({ name: "Updated Recruiter", email: "updated@recruiter.com", company: "UpdatedCorp" });

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ message: "Error updating recruiter" });
    });
  });

  describe("DELETE /admin/recruiters/:id", () => {
    it("should delete a recruiter successfully", async () => {
      const deletedRecruiter = { _id: "1", name: "Test Recruiter", email: "test@recruiter.com" };

      RecruiterModel.findByIdAndDelete.mockResolvedValue(deletedRecruiter);

      const res = await request(app).delete("/admin/recruiters/1");

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: "Recruiter deleted successfully" });
    });

    it("should return 404 if the recruiter is not found", async () => {
      RecruiterModel.findByIdAndDelete.mockResolvedValue(null);

      const res = await request(app).delete("/admin/recruiters/1");

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: "Recruiter not found" });
    });

    it("should return a 500 error if deleting the recruiter fails", async () => {
      RecruiterModel.findByIdAndDelete.mockRejectedValue(new Error("Database error"));

      const res = await request(app).delete("/admin/recruiters/1");

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ message: "Error deleting recruiter" });
    });
  });
});
