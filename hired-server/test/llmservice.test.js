import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import { resumeRoutes } from '../routes/resumeRoutes.js';
import { resumeController } from '../controllers/resumeController.js';

const app = express();
app.use(express.json());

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
        
        const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

        // Send a request
        const response = await request(app)
            .post('/resumes/generate')
            .send(requestData);

        // Expect correct response
        expect(response.status).toBe(200);

        // Check if console.log was called with correct data
        expect(logSpy).toHaveBeenCalledWith(expect.objectContaining(requestData));

        // Restore original console.log
        logSpy.mockRestore();
    });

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

        // Send the incomplete request
        const response = await request(app)
            .post('/resumes/generate')
            .send(incompleteRequestData);

        // Expect a 400 Bad Request response
        expect(response.status).toBe(400);

        // Check if the error message contains the missing field
        expect(response.body.message).toBe('email is required');
    });
});
