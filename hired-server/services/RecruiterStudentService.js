// services/RecruiterStudentService.js
import StudentModel from "../models/Students.js";

class StudentService {
  constructor(studentModelDependency = StudentModel) {
    this.StudentModel = studentModelDependency;
  }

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

// Export an instance of the service
export default new StudentService();
