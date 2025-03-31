// controllers/recruiterAuthController.js (updated)
import RecruiterAuthService from '../services/recruiterAuthService.js';

class RecruiterAuthController {
  constructor(authService = new RecruiterAuthService()) {
    this.authService = authService;
  }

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

  // GET recruiter by ID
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

  // GET all recruiters (with pagination)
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

  // PUT (update) recruiter
  updateRecruiter = async (req, res) => {
    try {
      const recruiterId = req.params.id;
      const updateData = req.body;
      
      // Prevent email changes for security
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