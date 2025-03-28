import express from 'express';
import { resumeController } from '../controllers/resumeController.js';

const router = express.Router();

const tag = "[resumeRoutes]";

router.get('/', async (req, res) => {
    try {
        await resumeController.getResumeATS(req, res);
    } catch (error) {
        console.error(tag, error.message);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/', async (req, res) => {
    try {
        await resumeController.resumeScore(req, res);
    } catch (error) {
        console.error(tag, error);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/generate', async (req, res) => {
    try {
        await resumeController.generateResume(req, res);
    } catch (error) {
        console.error(tag, error.message);
        res.status(500).send('Internal Server Error');
    }
});

export { router as resumeRoutes };