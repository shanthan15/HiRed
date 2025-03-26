// controllers/universityRecruiterController.js
import RecruiterAuthService from '../services/recruiterAuthService.js';

class UniversityRecruiterController {
  constructor() {
    this.recruiterService = new RecruiterAuthService();
  }

  // Get recruiter information by ID (safe version for university access)
  getRecruiterInfo = async (req, res) => {
    try {
      // Get the university ID from the token (for authorization)
      const universityId = req.user.id;
      
      // Get the recruiter ID from params
      const recruiterId = req.params.id;
      
      // Check if recruiterId is valid
      if (!recruiterId || typeof recruiterId !== 'string') {
        return res.status(400).json({ 
          message: 'Invalid recruiter ID format',
          receivedId: recruiterId
        });
      }

      // Retrieve recruiter with only public information
      const recruiter = await this.recruiterService.findRecruiterById(recruiterId);
      
      if (!recruiter) {
        return res.status(404).json({ message: 'Recruiter not found' });
      }
      
      // Return only necessary information (no sensitive data)
      res.json({
        recruiter: {
          _id: recruiter._id,
          name: recruiter.name,
          company: recruiter.company
        }
      });
    } catch (error) {
      console.error('Error in getRecruiterInfo:', error);
      res.status(500).json({ 
        message: 'Server error retrieving recruiter information',
        error: error.message
      });
    }
  };

  // Get all recruiters (limited information for university)
  getAllRecruiters = async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      
      const result = await this.recruiterService.findAllRecruiters(page, limit);
      
      // Filter out sensitive information
      const recruiters = result.recruiters.map(recruiter => ({
        _id: recruiter._id,
        name: recruiter.name,
        company: recruiter.company
      }));
      
      res.json({
        recruiters,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in getAllRecruiters:', error);
      res.status(500).json({ message: error.message });
    }
  };
}

export default UniversityRecruiterController;