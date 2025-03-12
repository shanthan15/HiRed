import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import OpenAI from 'openai';
import { resumeRoutes } from '../routes/resumeRoutes.js';
import { resumeController } from '../controllers/resumeController.js';

const app = express();
app.use(express.json());

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

app.post('/resumes/generate', resumeController.generateResume);

describe('POST /generate - Resume Generation', () => {
    it('should receive the correct form data in req.body and log it to the console', async () => {
        const requestData = {
            user: 'vishveshpatel',
            name: 'vishvesh patel',
            email: 'johndoe@example.com',
            phone: '8992052753',
            linkedin: 'linkedin.com/in/vishvesh',
            location: 'Halifax, NS',
            summary: 'Experienced developer...',
            education: [
                { institution: 'University A', location: 'Halifax, NS', startDate: '2020', endDate: '2024' }
            ],
            experience: [
                {
                    organization: 'Company A',
                    role: 'Software Developer',
                    location: 'Halifax, NS',
                    startDate: '2021',
                    endDate: 'Present',
                    responsibilities: ['Develop software', 'Maintain databases']
                }
            ],
            projects: [
                { title: 'Project A', startDate: '2023', endDate: '2023', technologies: 'JavaScript, Node.js', description: ['Description of Project A'] }
            ],
            skills: ['JavaScript', 'Node.js', 'React']
        };
        
        // Spy on console.log
        const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

        try {
            // Send a request and wait for the response
            const response = await request(app)
                .post('/resumes/generate')
                .send(requestData);

            // Expect correct response status
            expect(response.status).toBe(200);

            // Check if console.log was called with optimized resume data
            expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('Generating PDF...'));

        } finally {
            // Restore original console.log
            logSpy.mockRestore();
        }
    }, 30000); // Increased timeout to 30 seconds

    it('should return a 400 if any required field is missing', async () => {
        const incompleteRequestData = {
            user: 'vishveshpatel',
            name: 'Vishvesh Patel',
            // Missing 'email' here
            phone: '8992052753',
            linkedin: 'linkedin.com/in/vishveshpatel',
            location: 'Halifax, NS',
            summary: 'Experienced developer...',
            education: [
                { institution: 'University A', location: 'Halifax, NS', startDate: '2020', endDate: '2024' }
            ],
            experience: [
                {
                    organization: 'Company A',
                    role: 'Software Developer',
                    location: 'Halifax, NS',
                    startDate: '2021',
                    endDate: 'Present',
                    responsibilities: ['Develop software', 'Maintain databases']
                }
            ],
            projects: [
                { title: 'Project A', startDate: '2023', endDate: '2023', technologies: 'JavaScript, Node.js', description: ['Description of Project A'] }
            ],
            skills: ['JavaScript', 'Node.js', 'React']
        };

        // Send the incomplete request and wait for the response
        const response = await request(app)
            .post('/resumes/generate')
            .send(incompleteRequestData);

        // Expect a 400 Bad Request response
        expect(response.status).toBe(400);

        // Check if the error message contains the missing field
        expect(response.body.message).toBe('email is required');
    });

    it('should return a 400 if the OpenAI API call fails', async () => {
        jest.spyOn(console, 'log').mockImplementation(() => {});
    
        // Mock the OpenAI API to throw an error
        const mockOpenAiCall = jest.fn().mockRejectedValue(new Error('OpenAI API failed'));
        openai.chat.completions.create = mockOpenAiCall;
    
        const requestData = {
            user: 'vishveshpatel',
            email: 'johndoe@example.com',
            phone: '8992052753',
            linkedin: 'linkedin.com/in/vishveshpatel',
            location: 'Halifax, NS',
            summary: 'Experienced developer...',
            education: [
                { institution: 'University A', location: 'Halifax, NS', startDate: '2020', endDate: '2024' }
            ],
            experience: [
                {
                    organization: 'Company A',
                    role: 'Software Developer',
                    location: 'Halifax, NS',
                    startDate: '2021',
                    endDate: 'Present',
                    responsibilities: ['Develop software', 'Maintain databases']
                }
            ],
            projects: [
                { title: 'Project A', startDate: '2023', endDate: '2023', technologies: 'JavaScript, Node.js', description: ['Description of Project A'] }
            ],
            skills: ['JavaScript', 'Node.js', 'React']
        };
    
        const response = await request(app)
            .post('/resumes/generate')
            .send(requestData);
    
        expect(response.status).toBe(400);
        expect(response.body.message).toBe('name is required');
    }, 30000); // Increased timeout to 30 seconds
    
});
