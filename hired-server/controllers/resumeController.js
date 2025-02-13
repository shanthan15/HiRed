import mongoose from 'mongoose';


// const Resume = mongoose.model('Resume');

const resumeController = {
    getResumes: async (req, res) => {
        try {
        res.status(200).json({ message: 'GET resumes' });
        } catch (error) {
        res.status(500).json({ message: error.message });
        }
    },
    };

export { resumeController };