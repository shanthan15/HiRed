import UniversityModel from '../models/University.js';

class UniversityService {
  static async getAllUniversities() {
    const universities = await UniversityModel.find({}, 'name');
    return universities.map(univ => ({
      id: univ._id,
      name: univ.name,
    }));
  }
}

export default UniversityService;
