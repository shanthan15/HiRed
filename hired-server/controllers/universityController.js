import UniversityService from '../service/UniversityService.js';

class UniversityController {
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
