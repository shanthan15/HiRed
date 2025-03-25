// services/universityService.js
import UniversityModel from "../models/University.js";

class UniversityService {
  constructor(model = UniversityModel) {
    // Allow dependency injection for testing
    this.model = model;
  }

  async getAllUniversitiesForDropdown() {
    try {
      // Use the injected model (or default)
      const universities = await this.model.find({}, 'name');
      
      if (!universities || !Array.isArray(universities)) {
        return [];
      }
      
      return universities.map(university => ({
        id: university._id,
        name: university.name,
      }));
    } catch (error) {
      throw error;
    }
  }
}

export default UniversityService;