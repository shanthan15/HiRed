// services/RecruiterStudentService.js
import StudentModel from "../models/Students.js";

class StudentService {
  constructor(studentModelDependency = StudentModel) {
    this.StudentModel = studentModelDependency;
  }

  

  /**
   * Retrieves multiple students by their IDs.
   * Excludes passwords and populates university name.
   *
   * @param {Array<string>} studentIds - Array of student IDs.
   * @returns {Promise<Array<object>>} - List of student objects with university names.
   * @throws Will throw an error if the query fails.
   */

  async getStudentsByIds(studentIds) {
    try {
      const students = await this.StudentModel.find({ _id: { $in: studentIds } })
        .select('-password')
        .populate({
          path: 'university',
          select: 'name'
        });

      return students.map(student => ({
        ...student.toObject(),
        university: student.university?.name || null
      }));
    } catch (error) {
      throw new Error(`Error fetching students: ${error.message}`);
    }
  }

  
  /**
   * Retrieves a single student by ID.
   * Excludes password and populates university name.
   *
   * @param {string} studentId - ID of the student.
   * @returns {Promise<object>} - Student object with university name.
   * @throws Will throw an error if student not found or query fails.
   */

  async getStudentById(studentId) {
    try {
      const student = await this.StudentModel.findById(studentId)
        .select('-password')
        .populate({
          path: 'university',
          select: 'name'
        });

      if (!student) {
        throw new Error("Student not found");
      }

     

      return {
        ...student.toObject(),
        university: student.university?.name || null
      };
    } catch (error) {
      throw new Error(`Error fetching student: ${error.message}`);
    }
  }
}

export default StudentService;
