import StudentModel from '../../models/Students.js';
/**
 * @function ListStudents
 * @description Retrieves a list of all students with selected fields (name, email).
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * 
 * @returns {Object} JSON array of student objects or an error message
 */
const ListStudents = async (req, res) => {
    try{
        const students = await StudentModel.find({}, 'name email');
        res.json(students);
    } catch (error){
        console.error("Error fetching students:", error);
        res.status(500).json({ message: "Error fetching students" });
    }
}

/**
 * @function UpdateStudents
 * @description Updates student details by ID.
 * 
 * @param {Object} req - Express request object
 * @param {string} req.params.id - ID of the student to be updated
 * @param {Object} req.body - Updated student data
 * @param {string} req.body.name - Updated name of the student
 * @param {string} req.body.email - Updated email of the student
 * 
 * @param {Object} res - Express response object
 * 
 * @returns {Object} JSON response with the updated student or an error message
 */
const UpdateStudents = async (req, res) => {
    const { name, email } = req.body;
     // Check if required fields are missing
     if (!name || !email) {
        return res.status(400).json({ message: 'Invalid request body' });
    }
  try {
    const updatedStudent = await StudentModel.findByIdAndUpdate(
      req.params.id,
      { name, email },
      { new: true }
    );
    if (!updatedStudent) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(updatedStudent);
  } catch (error) {
    console.error("Error updating student:", error);
    res.status(500).json({ message: "Error updating student" });
  }
}

/**
 * @function DeleteStudents
 * @description Deletes a student by ID.
 * 
 * @param {Object} req - Express request object
 * @param {string} req.params.id - ID of the student to be deleted
 * 
 * @param {Object} res - Express response object
 * 
 * @returns {Object} JSON response confirming deletion or an error message
 */
const DeleteStudents = async (req, res) => {
    try {
    const deletedStudent = await StudentModel.findByIdAndDelete(req.params.id);
    if (!deletedStudent) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    console.error("Error deleting student:", error);
    res.status(500).json({ message: "Error deleting student" });
  }
}

export default {ListStudents, UpdateStudents, DeleteStudents};