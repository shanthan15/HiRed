## Usage Scenario

## 1. User Authentication

- ### Registration

  Students can register on the platform using their university-issued credentials. During registration, they provide their personal information and verify their identity via email. Recruiters can also register using a secure signup form. Also students would need to select their university to view jobs as per their university.

  ![University Signup](./Images/USignup.png)

  ![Student Signup](./Images/SSignup.png)

  ![Recruiter Signup](./Images/RecruiterSignUp.png)


- ### Login

  Once registered, users can log in using their email and password. Students, admins and recruiters will be directed to their respective dashboards upon successful login.

  ![University Login](./Images/Ulogin.png)

  ![Student Login](./Images/SLogin.png)

  ![Recruiter Login](./Images/RecruiterSignIn.png)

  For Admin Login, we are using different design as to differentiate from the user and admin perspective.
  ![Admin Login](./Images/AdminLogin.png)

- ### Forgot Password
  If a user forgets their password, they can reset it via the "Forgot Password" link. A secure reset link will be sent to their registered email.

## 2. Student Dashboard

- ### LLM powered Resume Generation

  Students can create a professional resume directly on the platform using a form or by importing their LinkedIn profile. The resume is saved and can be previewed before applying to jobs.

- ### ATS Score Checker

  After uploading or generating a resume, students can input their resume to calculate their ATS score. This helps them assess what needs to be improved in their resume.

- ### Job Listings

  Students can browse job opportunities posted by universities. Listings can be filtered by role and location.

- ### Apply to Jobs

  Students can apply to jobs using their saved resume and can track the status of thier jobs.

- ### Notifications
  Students receive in-platform notifications whenever a new job is posted by their university.

- ### Profile
  Students can check their profile and update it there.

## 3. University Admin Dashboard

- ### Create Jobs

  University Admins can create job listings by providing the role, description, required skills and other key details.

  ![University Dashboard - Create Job Posting](./Images/University_Dashboard.png)

- ### Job Listing
  University Admins can list all the jobs, update and delete all the jobs.

  ![University Dashboard - Job Listing](./Images/UJobListing.png)

  ![University Dashboard - Edit job](./Images/UEditJobListing.png)

  ![University Dashboard - View Job](./Images/UViewJobListing.png)

  ![University Dashboard - Delete Job](./Images/UDeleteJobListing.png)

- ### Grant access to recruiters
  University Admins can grant an access to third party recruiters to post the jobs, view student applicants, and other things. University Admins have the rights to revoke the access.

  ![University Dashboard - Grant Access to Third party recruiters](./Images/UAccessRequest.png)

## 4. Recruiter Dashboard

- ### Review Applications

  Recruiters can view applications received for the jobs they've posted. Each application includes the resumes of the students that have applied for the job.

- ### Accept/Reject Applicants
  Recruiters can accept or reject candidates. They can also shortlist applicants for further interview rounds. The application status will be visible to the students in student dashboard

## 5. Admin Dashboard

- ### Manage Universities, Students and Recruiters
  Admins can manage the registered universities, students and recruiters. They can edit and delete the data from the db directly from the UI.