// controllers/recruiterAuthController.js
import RecruiterAuthService from '../services/recruiterAuthService.js';

class RecruiterAuthController {
  constructor() {
    this.authService = new RecruiterAuthService();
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
}

export default RecruiterAuthController;