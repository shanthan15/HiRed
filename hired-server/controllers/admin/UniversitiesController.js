import UniversityModel from '../../models/University.js';

// List university logic
const ListUniversities = async (req, res) => {
    try{
        const universities = await UniversityModel.find({}, 'name email');
        res.json(universities);
      } catch (error){
        console.error("Error fetching universities:", error);
        res.status(500).json({ message: "Error fetching universities" });
      }
};

// Update the university logic 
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

// Delete university logic 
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