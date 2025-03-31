import UniversityModel from '../models/University.js';

class UniversityService {

/**
   * Fetches all universities from the database.
   * Only retrieves the 'name' field from each document.
   * Maps each university to an object with `id` and `name` properties.
   *
   * @returns {Promise<Array<{ id: string, name: string }>>} List of universities.
   */

  static async getAllUniversities() {
    const universities = await UniversityModel.find({}, 'name');
    return universities.map(univ => ({
      id: univ._id,
      name: univ.name,
    }));
  }
}

export default UniversityService;
