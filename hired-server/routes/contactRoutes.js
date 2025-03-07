import express from 'express';
import { contactController } from '../controllers/contactController.js';
import cors from 'cors';

const router = express.Router();

const tag = "[contactRoutes]";

router.post('/', async (req, res) => {
    try {
        await contactController(req, res);
    } catch (error) {
        console.error(tag, error.message);
        res.status(500).send('Internal Server Error');
    }
});

router.use(cors());
// router.post('/student', async (req, res) => {
//     try {
//         req.body.formType = 'student';
//         await contactController(req, res);
//     } catch (error) {
//         console.error(tag, error.message);
//         res.status(500).send('Internal Server Error');
//     }
// });

export { router as contactRoutes };

