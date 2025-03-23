import {jest} from '@jest/globals';
import { resumeController } from '../controllers/resumeController.js';
import express from 'express';


const app = express();
app.use(express.json());

app.use('/resume/linkedin', resumeController.getLinkedinProfile);

describe("getLinkedinProfile", () => {
    const requestData = {
        linkedin: "https://www.linkedin.com/in/shanthan-reddy-nandhi-8bb862144/"
    };

    it("should return 200 and the LinkedIn profile", async () => {
        const logSpy = jest.spyOn(console, "log").mockImplementation();
        const req = mockRequest(requestData);
        const res = mockResponse();

        try {
            await resumeController.getLinkedinProfile(req, res); // Removed unused 'response' variable
            expect(res.status).toHaveBeenCalledWith(200);
            expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("shanthan-reddy-nandhi-8bb862144"));
        } catch (error) {
            console.log(error);
        }
    });
    
    it("should return 400 if linkedin URL is missing in the request body", async () => {
        const req = mockRequest({});
        const res = mockResponse();

        await resumeController.getLinkedinProfile(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: "LinkedIn URL is required" });
    });

    it("should return 404 if LinkedIn profile is not found", async () => {
        const req = mockRequest({ linkedin: "nonexistent-profile" });
        const res = mockResponse();

        jest.spyOn(axios, "post").mockRejectedValueOnce({
            response: { status: 404, data: { name: "Profile not found" } },
        });

        await resumeController.getLinkedinProfile(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "Profile not found" });
    });
    });
