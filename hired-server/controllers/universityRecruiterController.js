import RecruiterAuthService from '../services/recruiterAuthService.js';
/**
 * @class UniversityRecruiterController
 * @description Controller to allow universities to access basic recruiter information.
 */
class UniversityRecruiterController {
  constructor() {
    /**
     * @property {RecruiterAuthService} recruiterService - Service to fetch recruiter data
     */
    this.recruiterService = new RecruiterAuthService();
  }

/**
   * @function getRecruiterInfo
   * @route GET /api/university/recruiters/:id
   * @description Retrieves safe (non-sensitive) recruiter information by ID.
   *
   * @param {Object} req - Express request object (expects `req.params.id`)
   * @param {Object} res - Express response object
   * @returns {Object} JSON with recruiter info or error message
   */
    getRecruiterInfo = async (req, res) => {
    try {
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

/**
   * @function getAllRecruiters
   * @route GET /api/university/recruiters
   * @description Fetches a paginated list of all recruiters (safe version for university access).
   *
   * @param {Object} req - Express request object (supports `query.page`, `query.limit`)
   * @param {Object} res - Express response object
   * @returns {Object} JSON array of recruiters with pagination metadata
   */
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