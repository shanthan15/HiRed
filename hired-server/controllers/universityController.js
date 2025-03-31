import UniversityService from '../service/UniversityService.js';

/**
 * @class UniversityController
 * @description Controller to handle operations related to universities
 */
class UniversityController {
  /**
   * @function getAllUniversities
   * @route GET /api/universities
   * @description Fetches all universities from the system.
   *
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} JSON array of universities or an error message
   */
  static async getAllUniversities(req, res) {
    try {
      const universities = await UniversityService.getAllUniversities();
      return res.status(200).json(universities);
    } catch (error) {
      console.error("Error fetching universities:", error);
      return res.status(500).json({ message: 'Failed to fetch universities' });
    }
  }
}

export default UniversityController;
