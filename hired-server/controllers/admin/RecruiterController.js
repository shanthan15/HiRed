import RecruiterModel from '../../models/Recruiter.js';

/**
 * @function ListRecruiters
 * @description Retrieves a list of all recruiters with selected fields (name, email, company).
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * 
 * @returns {Object} JSON response containing an array of recruiters or an error message
 */
const ListRecruiters = async (req, res) => {
    try {
        // Fetch all recruiters with specific fields
        const recruiter = await RecruiterModel.find({}, 'name email company');
        res.json(recruiter);
    } catch (error) {
        console.error("Error fetching recruiters:", error);
        res.status(500).json({ message: "Error fetching Employers" });
    }
};

/**
 * @function UpdateRecruiters
 * @description Updates recruiter details by ID.
 *
 * @param {Object} req - Express request object
 * @param {string} req.params.id - ID of the recruiter to be updated
 * @param {Object} req.body - Updated recruiter data
 * @param {string} req.body.name - Updated name of the recruiter
 * @param {string} req.body.email - Updated email of the recruiter
 * @param {string} req.body.company - Updated company name
 * 
 * @param {Object} res - Express response object
 * 
 * @returns {Object} JSON response containing the updated recruiter or an error message
 */
const UpdateRecruiters = async (req, res) => {
    try {
        // Validate request body
        const { name, email, company } = req.body;
        if (!name || !email || !company) {
            return res.status(400).json({ message: 'Invalid request body' });
        }

        // Update recruiter by ID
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



/**
 * @function DeleteRecruiters
 * @description Deletes a recruiter by ID.
 *
 * @param {Object} req - Express request object
 * @param {string} req.params.id - ID of the recruiter to be deleted
 * 
 * @param {Object} res - Express response object
 * 
 * @returns {Object} JSON response confirming deletion or an error message
 */
const DeleteRecruiters = async (req, res) => {
    try {
        // Delete recruiter by ID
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
