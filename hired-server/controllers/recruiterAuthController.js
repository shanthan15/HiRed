import RecruiterAuthService from '../services/recruiterAuthService.js';

/**
 * @class RecruiterAuthController
 * @description Controller for recruiter authentication and account management.
 */
class RecruiterAuthController {
  constructor() {
    /**
     * @property {RecruiterAuthService} authService - Service layer instance to handle business logic
     */
    this.authService = new RecruiterAuthService();
  }

  
  /**
   * @function signup
   * @description Registers a new recruiter if the email doesn't already exist.
   * 
   * @param {Object} req - Express request object
   * @param {Object} req.body - Recruiter signup data
   * @param {string} req.body.name - Recruiter's name
   * @param {string} req.body.email - Recruiter's email (must be unique)
   * @param {string} req.body.password - Recruiter's password
   * @param {string} req.body.company - Company name
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON with token and recruiter info or error message
   */
  signup = async (req, res) => {
    try {
      const { name, email, password, company } = req.body;

      const existingRecruiter = await this.authService.findRecruiterByEmail(email);
      if (existingRecruiter) {
        return res.status(400).json({ message: 'Recruiter already exists' });
      }

      const result = await this.authService.createRecruiter({ name, email, password, company });
      
      res.status(201).json({ token: result.token, recruiter: result.recruiter });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  /**
   * @function login
   * @description Authenticates a recruiter using email and password.
   * 
   * @param {Object} req - Express request object
   * @param {Object} req.body - Login data
   * @param {string} req.body.email - Recruiter's email
   * @param {string} req.body.password - Recruiter's password
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON with token and recruiter info or error message
   */
  login = async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const result = await this.authService.authenticateRecruiter(email, password);
      
      if (!result.success) {
        return res.status(400).json({ message: result.message });
      }

      res.json({ token: result.token, recruiter: result.recruiter });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

/**
   * @function getRecruiter
   * @description Retrieves a recruiter by their ID.
   * 
   * @param {Object} req - Express request object
   * @param {string} req.params.id - ID of the recruiter to fetch
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON with recruiter info or error message
   */
    getRecruiter = async (req, res) => {
    try {
      const recruiterId = req.params.id;
      const recruiter = await this.authService.findRecruiterById(recruiterId);
      
      if (!recruiter) {
        return res.status(404).json({ message: 'Recruiter not found' });
      }
      
      res.json({ recruiter });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

/**
   * @function getAllRecruiters
   * @description Retrieves all recruiters with pagination support.
   * 
   * @param {Object} req - Express request object
   * @param {Object} req.query - Query params for pagination
   * @param {number} [req.query.page=1] - Page number
   * @param {number} [req.query.limit=10] - Number of results per page
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON list of recruiters or error message
   */
    getAllRecruiters = async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      
      const recruiters = await this.authService.findAllRecruiters(page, limit);
      res.json(recruiters);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

/**
   * @function updateRecruiter
   * @description Updates the recruiter's details (excluding email).
   * 
   * @param {Object} req - Express request object
   * @param {string} req.params.id - ID of the recruiter to update
   * @param {Object} req.body - Recruiter fields to update
   * @param {Object} res - Express response object
   * 
   * @returns {Object} JSON with updated recruiter or error message
   */
    updateRecruiter = async (req, res) => {
    try {
      const recruiterId = req.params.id;
      const updateData = req.body;
      
      if (updateData.email) {
        delete updateData.email;
      }
      
      const updatedRecruiter = await this.authService.updateRecruiter(recruiterId, updateData);
      
      if (!updatedRecruiter) {
        return res.status(404).json({ message: 'Recruiter not found' });
      }
      
      res.json({ recruiter: updatedRecruiter });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };
}

export default RecruiterAuthController;