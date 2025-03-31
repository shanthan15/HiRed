// services/universityService.js
import UniversityModel from "../models/University.js";

class UniversityService {
  constructor(model = UniversityModel) {
    // Allow dependency injection for testing
    this.model = model;
  }

 /**
   * Retrieves all universities to be used in dropdowns or selection lists.
   * Only returns `_id` and `name` fields for each university.
   *
   * @returns {Promise<Array<{id: string, name: string}>>} Array of simplified university objects.
   * @throws Will throw an error if the database operation fails.
   */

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
       // Log the error for debugging
      console.error("Error occurred while getting all universities", error);

      // Optionally, throw a custom error with a user-friendly message
      throw new Error("An error occurred while sending notifications. Please try again later.");
    }
  }
}

export default UniversityService;