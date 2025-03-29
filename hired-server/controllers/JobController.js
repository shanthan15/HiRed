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

  static async getAllJobs(req, res) {
    try {
      const jobs = await JobService.getAllJobs();
      return res.status(200).json(jobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      return res.status(500).json({ message: 'Error fetching jobs', error: error.message });
    }
  }

  static async getJobById(req, res) {
    try {
      const job = await JobService.getJobById(req.params.id);
      if (!job) {
        return res.status(404).json({ message: 'Job not found' });
      }
      return res.status(200).json(job);
    } catch (error) {
      console.error('Error fetching job:', error);
      return res.status(500).json({ message: 'Error fetching job', error: error.message });
    }
  }

  static async createJob(req, res) {
    try {
      const { universityName, ...jobDetails } = req.body;
      const studentUser = req.user; // just in case you want to log or validate creator

      const result = await JobService.createJobWithNotifications(universityName, jobDetails);

      if (result.notificationError) {
        return res.status(500).json({
          message: 'Job created, but error creating notifications',
          error: result.notificationError.message,
        });
      }

      return res.status(201).json({
        message: 'Job created successfully',
        job: result.job,
      });
    } catch (err) {
      console.error(err);
      return res.status(400).json({ message: 'Error creating job', error: err.message });
    }
  }

  static async updateJob(req, res) {
    try {
      const updatedJob = await JobService.updateJob(req.params.id, req.body);
      if (!updatedJob) {
        return res.status(404).json({ message: "Job not found" });
      }
      return res.status(200).json({ message: "Job updated successfully", job: updatedJob });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Error updating job", error: err.message });
    }
  }

  // ✅ Delete job
  static async deleteJob(req, res) {
    try {
      const deletedJob = await JobService.deleteJob(req.params.id);
      if (!deletedJob) {
        return res.status(404).json({ message: "Job not found" });
      }
      return res.status(200).json({ message: "Job deleted successfully" });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Error deleting job", error: err.message });
    }
  }

}

export default JobController;
