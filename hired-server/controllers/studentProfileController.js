import bcrypt from 'bcrypt';
import StudentModel from '../models/Students.js';
import UniversityModel from '../models/University.js';

/**
 * @function getStudentProfile
 * @route GET /api/student/profile
 * @description Retrieves the authenticated student's profile including their associated university name.
 *
 * @param {Object} req - Express request object (expects `req.user.id` from middleware)
 * @param {Object} res - Express response object
 * @returns {Object} JSON student profile data or error message
 */
export const getStudentProfile = async (req, res) => {
  try {
    const studentId = req.user.id;

    const student = await StudentModel.findById(studentId)
      .select('-password')
      .populate({
        path: 'university',
        select: 'name'  // Explicitly select the name field
      });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Transform the response to ensure university is properly formatted
    const formattedStudent = {
      ...student.toObject(),
      university: student.university ? student.university.name : null
    };
    res.json(formattedStudent);
  } catch (error) {
    console.error("Error fetching student profile:", error);
    res.status(500).json({ message: "Error fetching profile", error: error.message });
  }
};

/**
 * @function updateStudentProfile
 * @route PUT /api/student/profile
 * @description Updates the student's profile with new information. Handles optional university name resolution and password hashing.
 *
 * @param {Object} req - Express request object (expects updated profile data and `req.user.id`)
 * @param {Object} res - Express response object
 * @returns {Object} JSON message and updated profile or error message
 */
export const updateStudentProfile = async (req, res) => {
  try {
    const studentId = req.user.id;
    const updates = { ...req.body };

    // If university name is provided, look up the university ID
    if (updates.university) {
      // First, try to find the university by name
      const university = await UniversityModel.findOne({ name: updates.university });
      
      if (!university) {
        return res.status(400).json({ 
          message: "University not found. Please provide a valid university name." 
        });
      }
      
      // Replace the university name with the university ObjectId
      updates.university = university._id;
    }

    // Handle password update if needed
    if (updates.password) {
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(updates.password, salt);
    }

    const student = await StudentModel.findByIdAndUpdate(
      studentId,
      { $set: updates },
      { new: true }
    )
      .select('-password')
      .populate({
        path: 'university',
        select: 'name'
      });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Format the response
    const formattedStudent = {
      ...student.toObject(),
      university: student.university ? student.university.name : null
    };

    res.json({
      message: "Profile updated successfully",
      student: formattedStudent
    });
  } catch (error) {
    console.error("Error updating student profile:", error);
    res.status(500).json({ message: "Error updating profile", error: error.message });
  }
};
