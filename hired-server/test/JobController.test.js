// test/JobController.test.js
import JobController from '../controllers/JobController.js';
import JobService from '../service/JobService.js';

jest.mock('../service/JobService.js');

describe('JobController', () => {
  let req, res;

  beforeEach(() => {
    req = {
      user: { id: 'student1' },
      body: {},
      params: {}
    };
    res = {
      status: jest.fn(() => res),
      json: jest.fn(),
      setHeader: jest.fn()
    };
    jest.clearAllMocks();
  });

  describe('markJobAsApplied', () => {
    it('should mark job as applied successfully', async () => {
      req.params.jobId = 'job1';
      JobService.markJobAsApplied.mockResolvedValue();

      await JobController.markJobAsApplied(req, res);

      expect(JobService.markJobAsApplied).toHaveBeenCalledWith('job1', 'student1');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: 'Job marked as applied' });
    });

    it('should return 404 if job not found', async () => {
      req.params.jobId = 'job1';
      JobService.markJobAsApplied.mockRejectedValue(new Error('Job not found'));

      await JobController.markJobAsApplied(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Job not found' });
    });

    it('should return 500 for other errors', async () => {
      req.params.jobId = 'job1';
      JobService.markJobAsApplied.mockRejectedValue(new Error('Some other error'));

      await JobController.markJobAsApplied(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Server error',
        error: 'Some other error'
      });
    });
  });

  describe('getJobsForStudent', () => {
    it('should return jobs for student', async () => {
      const jobs = [{ id: 'job1' }, { id: 'job2' }];
      JobService.getJobsForStudent.mockResolvedValue(jobs);

      await JobController.getJobsForStudent(req, res);

      expect(JobService.getJobsForStudent).toHaveBeenCalledWith('student1');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(jobs);
    });

    it('should return 500 on error', async () => {
      JobService.getJobsForStudent.mockRejectedValue(new Error('Error fetching'));
      
      await JobController.getJobsForStudent(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Server error',
        error: 'Error fetching'
      });
    });
  });

  describe('getAllJobs', () => {
    it('should return all jobs for university', async () => {
      const jobs = [{ id: 'job1' }, { id: 'job2' }];
      JobService.getJobsByUniversityId.mockResolvedValue(jobs);

      await JobController.getAllJobs(req, res);

      // Using req.user.id as the university id
      expect(JobService.getJobsByUniversityId).toHaveBeenCalledWith('student1');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(jobs);
    });

    it('should return 500 on error', async () => {
      JobService.getJobsByUniversityId.mockRejectedValue(new Error('Error fetching jobs'));

      await JobController.getAllJobs(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error fetching jobs',
        error: 'Error fetching jobs'
      });
    });
  });

  describe('getJobById', () => {
    it('should return a job if found', async () => {
      req.params.id = 'job1';
      const job = { id: 'job1', title: 'Job Title' };
      JobService.getJobById.mockResolvedValue(job);

      await JobController.getJobById(req, res);

      expect(JobService.getJobById).toHaveBeenCalledWith('job1');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(job);
    });

    it('should return 404 if job is not found', async () => {
      req.params.id = 'job1';
      JobService.getJobById.mockResolvedValue(null);

      await JobController.getJobById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Job not found' });
    });

    it('should return 500 on error', async () => {
      req.params.id = 'job1';
      JobService.getJobById.mockRejectedValue(new Error('Error fetching job'));

      await JobController.getJobById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error fetching job',
        error: 'Error fetching job'
      });
    });
  });

  describe('createJob', () => {
    it('should create a job successfully', async () => {
      req.body = { universityName: 'UniName', title: 'Job Title' };
      const fakeResult = { job: { id: 'job1' } };
      JobService.createJobWithNotifications.mockResolvedValue(fakeResult);

      await JobController.createJob(req, res);

      expect(JobService.createJobWithNotifications).toHaveBeenCalledWith(
        'UniName',
        { title: 'Job Title' }
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Job created successfully',
        job: fakeResult.job
      });
    });

    it('should return 500 if notificationError exists', async () => {
      req.body = { universityName: 'UniName', title: 'Job Title' };
      const fakeResult = { notificationError: { message: 'Notification failed' } };
      JobService.createJobWithNotifications.mockResolvedValue(fakeResult);

      await JobController.createJob(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Job created, but error creating notifications',
        error: 'Notification failed'
      });
    });

    it('should return 400 on error', async () => {
      req.body = { universityName: 'UniName', title: 'Job Title' };
      JobService.createJobWithNotifications.mockRejectedValue(new Error('Creation error'));

      await JobController.createJob(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error creating job',
        error: 'Creation error'
      });
    });
  });

  describe('updateJob', () => {
    it('should update job successfully', async () => {
      req.params.id = 'job1';
      req.body = { title: 'Updated Title' };
      const updatedJob = { id: 'job1', title: 'Updated Title' };
      JobService.updateJob.mockResolvedValue(updatedJob);

      await JobController.updateJob(req, res);

      expect(JobService.updateJob).toHaveBeenCalledWith('job1', { title: 'Updated Title' });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Job updated successfully',
        job: updatedJob
      });
    });

    it('should return 404 if job not found', async () => {
      req.params.id = 'job1';
      req.body = { title: 'Updated Title' };
      JobService.updateJob.mockResolvedValue(null);

      await JobController.updateJob(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Job not found' });
    });

    it('should return 500 on error', async () => {
      req.params.id = 'job1';
      req.body = { title: 'Updated Title' };
      JobService.updateJob.mockRejectedValue(new Error('Update error'));

      await JobController.updateJob(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error updating job',
        error: 'Update error'
      });
    });
  });

  describe('deleteJob', () => {
    it('should delete job successfully', async () => {
      req.params.id = 'job1';
      const deletedJob = { id: 'job1' };
      JobService.deleteJob.mockResolvedValue(deletedJob);

      await JobController.deleteJob(req, res);

      expect(JobService.deleteJob).toHaveBeenCalledWith('job1');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: 'Job deleted successfully' });
    });

    it('should return 404 if job not found', async () => {
      req.params.id = 'job1';
      JobService.deleteJob.mockResolvedValue(null);

      await JobController.deleteJob(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Job not found' });
    });

    it('should return 500 on error', async () => {
      req.params.id = 'job1';
      JobService.deleteJob.mockRejectedValue(new Error('Delete error'));

      await JobController.deleteJob(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error deleting job',
        error: 'Delete error'
      });
    });
  });

  describe('applyToJob', () => {
    it('should apply to job successfully', async () => {
      req.params.jobId = 'job1';
      const job = { toObject: () => ({ id: 'job1', title: 'Job Title' }) };
      JobService.applyToJob.mockResolvedValue(job);

      await JobController.applyToJob(req, res);

      expect(JobService.applyToJob).toHaveBeenCalledWith('job1', 'student1');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Application submitted successfully',
        job: { id: 'job1', title: 'Job Title', applied: true }
      });
    });

    it('should return 404 if job not found', async () => {
      req.params.jobId = 'job1';
      JobService.applyToJob.mockRejectedValue(new Error('Job not found'));

      await JobController.applyToJob(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Job not found' });
    });

    it('should return 404 if student not found', async () => {
      req.params.jobId = 'job1';
      JobService.applyToJob.mockRejectedValue(new Error('Student not found'));

      await JobController.applyToJob(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Student not found' });
    });

    it('should return 400 if already applied', async () => {
      req.params.jobId = 'job1';
      JobService.applyToJob.mockRejectedValue(new Error('Already applied'));

      await JobController.applyToJob(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'You have already applied for this job' });
    });

    it('should return 500 for other errors', async () => {
      req.params.jobId = 'job1';
      JobService.applyToJob.mockRejectedValue(new Error('Some other error'));

      await JobController.applyToJob(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Failed to apply for the job',
        error: 'Some other error'
      });
    });
  });

  describe('getAppliedJobs', () => {
    it('should return applied jobs', async () => {
      const jobs = [{ id: 'job1' }, { id: 'job2' }];
      JobService.getAppliedJobs.mockResolvedValue(jobs);

      await JobController.getAppliedJobs(req, res);

      expect(JobService.getAppliedJobs).toHaveBeenCalledWith('student1');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(jobs);
    });

    it('should return 500 on error', async () => {
      JobService.getAppliedJobs.mockRejectedValue(new Error('Error fetching applied jobs'));

      await JobController.getAppliedJobs(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Failed to fetch applied jobs',
        error: 'Error fetching applied jobs'
      });
    });
  });

  describe('getJobsByUniversity', () => {
    it('should return jobs for student university', async () => {
      const jobs = [{ id: 'job1' }];
      JobService.getJobsForStudentUniversity.mockResolvedValue(jobs);

      await JobController.getJobsByUniversity(req, res);

      expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'application/json');
      expect(JobService.getJobsForStudentUniversity).toHaveBeenCalledWith('student1');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(jobs);
    });

    it('should return 404 for specific error messages', async () => {
      JobService.getJobsForStudentUniversity.mockRejectedValue(new Error('Student not found'));

      await JobController.getJobsByUniversity(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Student not found' });

      jest.clearAllMocks();
      JobService.getJobsForStudentUniversity.mockRejectedValue(new Error('Student is not associated with any university'));

      await JobController.getJobsByUniversity(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Student is not associated with any university' });
    });

    it('should return 500 for other errors in getJobsByUniversity', async () => {
      JobService.getJobsForStudentUniversity.mockRejectedValue(new Error('Some other error'));

      await JobController.getJobsByUniversity(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error fetching jobs',
        error: 'Some other error'
      });
    });
  });
});
