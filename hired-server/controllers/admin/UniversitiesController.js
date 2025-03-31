import UniversityModel from '../../models/University.js';

/**
 * @function ListUniversities
 * @description Retrieves a list of all universities with selected fields (name, email).
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * 
 * @returns {Object} JSON array of university objects or an error message
 */
const ListUniversities = async (req, res) => {
    try{
        const universities = await UniversityModel.find({}, 'name email');
        res.json(universities);
      } catch (error){
        console.error("Error fetching universities:", error);
        res.status(500).json({ message: "Error fetching universities" });
      }
};

/**
 * @function UpdateUniversity
 * @description Updates university details by ID.
 * 
 * @param {Object} req - Express request object
 * @param {string} req.params.id - ID of the university to be updated
 * @param {Object} req.body - Updated university data
 * @param {string} req.body.name - Updated name of the university
 * @param {string} req.body.email - Updated email of the university
 * 
 * @param {Object} res - Express response object
 * 
 * @returns {Object} JSON response with the updated university or an error message
 */
const UpdateUniversity = async (req, res) => {
    const { id } = req.params;
    const { name, email } = req.body;

     // Check if required fields are missing
     if (!name || !email) {
        return res.status(400).json({ message: 'Invalid request body' });
    }
  
    try {
      const updatedUniversity = await UniversityModel.findByIdAndUpdate(id, { name, email }, { new: true });
  
      if (!updatedUniversity) {
        return res.status(404).json({ message: "University not found" });
      }
  
      res.json({ message: "University updated successfully", updatedUniversity });
    } catch (error) {
      console.error("Error updating university:", error);
      res.status(500).json({ message: "Error updating university" });
    }
}

/**
 * @function DeleteUniversity
 * @description Deletes a university by ID.
 * 
 * @param {Object} req - Express request object
 * @param {string} req.params.id - ID of the university to be deleted
 * 
 * @param {Object} res - Express response object
 * 
 * @returns {Object} JSON response confirming deletion or an error message
 */
const DeleteUniversity = async (req, res) => {
    const { id } = req.params;

    try {
        const deletedUniversity = await UniversityModel.findByIdAndDelete(id);

        if (!deletedUniversity) {
        return res.status(404).json({ message: "University not found" });
        }

        res.json({ message: "University deleted successfully" });
    } catch (error) {
        console.error("Error deleting university:", error);
        res.status(500).json({ message: "Error deleting university" });
    }
}

export default {ListUniversities, UpdateUniversity, DeleteUniversity}