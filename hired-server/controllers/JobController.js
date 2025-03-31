import JobService from '../service/JobService.js';
 
class JobController {
  /**
   * Marks a job as applied by the logged-in student.
   */
  static async markJobAsApplied(req, res) {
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
 
  /**
   * Fetch all jobs applied by the student.
   */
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
 
  /**
   * Fetch all jobs posted by a university.
   */
  static async getAllJobs(req, res) {
    try {
      const universityId = req.user.id; // Logged-in university user's ID
      const jobs = await JobService.getJobsByUniversityId(universityId);
      return res.status(200).json(jobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      return res.status(500).json({ message: 'Error fetching jobs', error: error.message });
    }
  }
 
  /**
   * Get a specific job by its ID.
   */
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
 
  /**
   * Create a new job post with notification dispatch.
   */
  static async createJob(req, res) {
    try {
      const { universityName, ...jobDetails } = req.body; 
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
 
  /**
   * Update an existing job post by ID.
   */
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
 
  /**
   * Delete a job post by ID.
   */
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
 
  /**
   * Apply to a job by a student.
   */
  static async applyToJob(req, res) {
    const { jobId } = req.params;
    const studentId = req.user.id;
 
    try {
      const job = await JobService.applyToJob(jobId, studentId);
 
      const jobWithStatus = job.toObject();
      jobWithStatus.applied = true;
 
      return res.status(200).json({
        message: "Application submitted successfully",
        job: jobWithStatus
      });
    } catch (error) {
      if (error.message === "Job not found" || error.message === "Student not found") {
        return res.status(404).json({ message: error.message });
      } else if (error.message === "Already applied") {
        return res.status(400).json({ message: "You have already applied for this job" });
      }
      console.error("Error applying to job:", error);
      return res.status(500).json({
        message: "Failed to apply for the job",
        error: error.message
      });
    }
  }
 
  /**
   * Get all jobs the logged-in student has applied to.
   */
  static async getAppliedJobs(req, res) {
    const studentId = req.user.id;
 
    try {
      const jobs = await JobService.getAppliedJobs(studentId);
      return res.status(200).json(jobs);
    } catch (error) {
      console.error("Error fetching applied jobs:", error);
      return res.status(500).json({
        message: "Failed to fetch applied jobs",
        error: error.message
      });
    }
  }
 
  /**
   * Get jobs from the student's university only.
   */
  static async getJobsByUniversity(req, res) {
    try {
      const studentId = req.user.id;
      res.setHeader('Content-Type', 'application/json');
 
      const jobs = await JobService.getJobsForStudentUniversity(studentId);
      return res.status(200).json(jobs);
 
    } catch (error) {
      if (error.message === "Student not found" || error.message === "Student is not associated with any university") {
        return res.status(404).json({ message: error.message });
      }
 
      console.error("Error fetching university jobs:", error);
      return res.status(500).json({
        message: "Error fetching jobs",
        error: error.message
      });
    }
 
    }
  }
 
export default JobController;