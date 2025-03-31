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

   /**
   * Finds a recruiter by email.
   * @param {string} email - The recruiter's email address.
   * @returns {Promise<Object|null>} - The recruiter document or null if not found.
   */

  async findRecruiterByEmail(email) {
    return await this.Recruiter.findOne({ email });
  }

/**
   * Finds a recruiter by ID and excludes the password field.
   * @param {string} id - The recruiter's ID.
   * @returns {Promise<Object|null>} - The recruiter object without password.
   */

  async findRecruiterById(id) {
    return await this.Recruiter.findById(id).select('-password');
  }

   /**
   * Retrieves all recruiters with pagination, excluding passwords.
   * @param {number} page - Page number for pagination.
   * @param {number} limit - Number of records per page.
   * @returns {Promise<Object>} - Paginated recruiters and metadata.
   */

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

 /**
   * Creates a new recruiter and generates a JWT token.
   * @param {Object} recruiterData - The recruiter's data.
   * @returns {Promise<Object>} - Object containing token and recruiter data.
   */

  async createRecruiter(recruiterData) {
    // Hash the password before saving to ensure authentication works correctly
    // const salt = await this.bcrypt.genSalt(10);
    // recruiterData.password = await this.bcrypt.hash(recruiterData.password, salt);
    const recruiter = new this.Recruiter(recruiterData);
    await recruiter.save();
    const token = this.generateToken(recruiter);
    return { token, recruiter };
  }

    /**
   * Updates recruiter data, including password if provided.
   * @param {string} id - The recruiter's ID.
   * @param {Object} updateData - Fields to update.
   * @returns {Promise<Object|null>} - The updated recruiter without password.
   */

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

 /**
   * Authenticates a recruiter with email and password.
   * @param {string} email - The recruiter's email.
   * @param {string} password - The plain-text password.
   * @returns {Promise<Object>} - Success status, token, and recruiter data.
   */

  async authenticateRecruiter(email, password) {
    const recruiter = await this.findRecruiterByEmail(email);
    if (!recruiter) return { success: false, message: 'Invalid credentials' };

    const isMatch = await this.bcrypt.compare(password, recruiter.password);
    if (!isMatch) return { success: false, message: 'Invalid credentials' };

    const token = this.generateToken(recruiter);
    return { success: true, token, recruiter };
  }

   /**
   * Generates a JWT token for a recruiter.
   * @param {Object} recruiter - Recruiter document.
   * @returns {string} - Signed JWT token.
   */

  generateToken(recruiter) {
    return this.jwt.sign(
      { id: recruiter._id, email: recruiter.email },
      config.SECRET_KEY,
      { expiresIn: '1h' }
    );
  }
}

export default RecruiterAuthService;
