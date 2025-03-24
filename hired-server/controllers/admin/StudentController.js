import StudentModel from '../../models/Students.js';

const ListStudents = async (req, res) => {
    try{
        const students = await StudentModel.find({}, 'name email');
        console.log("Students = ", students);
        res.json(students);
    } catch (error){
        console.error("Error fetching students:", error);
        res.status(500).json({ message: "Error fetching students" });
    }
}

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