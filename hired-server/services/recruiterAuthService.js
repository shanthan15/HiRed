import RealRecruiter from '../models/Recruiter.js';
import realBcrypt from 'bcrypt';
import realJwt from 'jsonwebtoken';
import config from "../utils/config.js";

class RecruiterAuthService {
  constructor({ Recruiter = RealRecruiter, bcrypt = realBcrypt, jwt = realJwt } = {}) {
    this.Recruiter = Recruiter;
    this.bcrypt = bcrypt;
    this.jwt = jwt;
  }

  async findRecruiterByEmail(email) {
    return await this.Recruiter.findOne({ email });
  }

  async findRecruiterById(id) {
    return await this.Recruiter.findById(id).select('-password');
  }

  async findAllRecruiters(page, limit) {
    const skip = (page - 1) * limit;
    
    const recruiters = await this.Recruiter
      .find({})
      .select('-password')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    
    const total = await this.Recruiter.countDocuments();
    
    return {
      recruiters,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async createRecruiter(recruiterData) {
    // Hash the password before saving to ensure authentication works correctly
    // const salt = await this.bcrypt.genSalt(10);
    // recruiterData.password = await this.bcrypt.hash(recruiterData.password, salt);
    const recruiter = new this.Recruiter(recruiterData);
    await recruiter.save();
    const token = this.generateToken(recruiter);
    return { token, recruiter };
  }

  async updateRecruiter(id, updateData) {
    // If password is included in update, hash it before saving
    if (updateData.password) {
      const salt = await this.bcrypt.genSalt(10);
      updateData.password = await this.bcrypt.hash(updateData.password, salt);
    }
    
    return await this.Recruiter.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');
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
      config.SECRET_KEY,
      { expiresIn: '1h' }
    );
  }
}

export default RecruiterAuthService;
