import RecruiterModel from '../../models/Recruiter.js';

const ListRecruiters = async (req, res) => {
    try {
        const recruiter = await RecruiterModel.find({}, 'name email company');
        console.log("Employers = ", recruiter);
        res.json(recruiter);
    } catch (error) {
        console.error("Error fetching recruiters:", error);
        res.status(500).json({ message: "Error fetching Employers" });
    }
};

// Update recruiter logic 
const UpdateRecruiters = async (req, res) => {
    try {
        const { name, email, company } = req.body;
        if (!name || !email || !company) {
            return res.status(400).json({ message: 'Invalid request body' });
        }
        const recruiter = await RecruiterModel.findByIdAndUpdate(
            req.params.id, 
            { name, email, company }, 
            { new: true }
        );
        
        if (!recruiter) {
            return res.status(404).json({ message: 'Recruiter not found' }); // FIXED: Consistent JSON response
        }
        
        res.json(recruiter);
    } catch (err) {
        res.status(500).json({ message: "Error updating recruiter" }); // FIXED: Standard error message
    }
}

// Delete recruiter logic 
const DeleteRecruiters = async (req, res) => {
    try {
        const recruiter = await RecruiterModel.findByIdAndDelete(req.params.id);
        
        if (!recruiter) {
            return res.status(404).json({ message: 'Recruiter not found' }); // FIXED: Consistent JSON response
        }
        
        res.json({ message: 'Recruiter deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: "Error deleting recruiter" }); // FIXED: Standard error message
    }
}

export default { ListRecruiters, UpdateRecruiters, DeleteRecruiters };
