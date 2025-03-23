// controllers/JobController.js
import JobService from '../service/JobService.js';

class JobController {
  static async markJobAsApplied(req, res) {
    console.log("REQ.USER:", req.user);  // Debugging line
    const { jobId } = req.params;
    const studentId = req.user.id; // Provided by your auth middleware

    try {
      await JobService.markJobAsApplied(jobId, studentId);
      return res.status(200).json({ message: 'Job marked as applied' });
    } catch (error) {
      if (error.message === 'Job not found') {
        return res.status(404).json({ message: 'Job not found' });
      }
      console.error('Error marking job as applied:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  static async getJobsForStudent(req, res) {
    const studentId = req.user.id; // Comes from JWT middleware

    try {
      const jobs = await JobService.getJobsForStudent(studentId);
      return res.status(200).json(jobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
}

export default JobController;
