// services/recruiterAuthService.js
import RealRecruiter from '../models/Recruiter.js';
import realBcrypt from 'bcrypt';
import realJwt from 'jsonwebtoken';

class RecruiterAuthService {
  constructor({ Recruiter = RealRecruiter, bcrypt = realBcrypt, jwt = realJwt } = {}) {
    this.Recruiter = Recruiter;
    this.bcrypt = bcrypt;
    this.jwt = jwt;
  }

  async findRecruiterByEmail(email) {
    return await this.Recruiter.findOne({ email });
  }

  async createRecruiter(recruiterData) {
    const recruiter = new this.Recruiter(recruiterData);
    await recruiter.save();
    const token = this.generateToken(recruiter);
    return { token, recruiter };
  }

  async authenticateRecruiter(email, password) {
    const recruiter = await this.findRecruiterByEmail(email);
    if (!recruiter) return { success: false, message: 'Invalid credentials' };

    const isMatch = await this.bcrypt.compare(password, recruiter.password);
    if (!isMatch) return { success: false, message: 'Invalid credentials' };

    const token = this.generateToken(recruiter);
    return { success: true, token, recruiter };
  }

  generateToken(recruiter) {
    return this.jwt.sign(
      { id: recruiter._id, email: recruiter.email },
      process.env.SECRET_KEY,
      { expiresIn: '1h' }
    );
  }
}

export default RecruiterAuthService;
