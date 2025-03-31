## Usage Scenario

## 1. User Authentication

- ### Registration

  Students can register on the platform using their university-issued credentials. During registration, they provide their personal information and verify their identity via email. Recruiters can also register using a secure signup form. Also students would need to select their university to view jobs as per their university.

  ![University Signup](./Images/USignup.png)
  *Figure 1: The University signup will allow students to signup with their email id and directly with their Google Account.*

  ![Student Signup](./Images/SSignup.png)
  *Figure 2: The Student signup will allow students to signup with their email id and directly with their Google Account.*

  ![Recruiter Signup](./Images/RecruiterSignUp.png)
  *Figure 3: The Recruiter signup will allow students to signup with their email id and directly with their Google Account.*


- ### Login

  Once registered, users can log in using their email and password. Students, admins and recruiters will be directed to their respective dashboards upon successful login.

  ![University Login](./Images/Ulogin.png)
  *Figure 4: The University Login will allow universities to Login with their email id and directly with their Google Account.*

  ![Student Login](./Images/SLogin.png)
  *Figure 5: The Student Login will allow students to Login with their email id and directly with their Google Account.*

  ![Recruiter Login](./Images/RecruiterSignIn.png)
  *Figure 6: The Recruiter Login will allow recruiters to Login with their email id.*

  For Admin Login, we are using different design as to differentiate from the user and admin perspective.
  ![Admin Login](./Images/AdminLogin.png)
  *Figure 7: The Admin Login will allow admins to Login with their credentials.*

- ### Forgot Password
  If a user forgets their password, they can reset it via the "Forgot Password" link. A secure reset link will be sent to their registered email.

  ![Forget Password University](./Images/UforgetPassword.png)
  *Figure 8: University can reset their password by putting the email id and if it is registered it will send an email to reset the password with the link.*

  ![Forget Password Student](./Images/SforgerPassword.png)
  *Figure 9: Students can reset their password by putting the email id and if it is registered it will send an email to reset the password with the link.*

  ![Forget Password Mail with Link](./Images/ResetPasswordMail.png)
  *Figure 10: Reset Password Mail.*


## 2. Student Dashboard

- ### LLM powered Resume Generation

  Students can create a professional resume directly on the platform using a form or by importing their LinkedIn profile. The resume is saved and can be previewed before applying to jobs.

  ![Student dashbaord - LLM based resume generation](./Images/LinkedinURL.png)
  *Figure 11: Asking the user if they have the linkedin profile or not to generate the resume*

  ![Student dashbaord - Populated Information](./Images/PopulatedInfo.png)
  *Figure 12: Populated information scraped from the linkedin URL*

- ### ATS Score Checker

  After uploading or generating a resume, students can input their resume to calculate their ATS score. This helps them assess what needs to be improved in their resume.

  ![Student dashbaord - ATS Score checker](./Images/ATS.png)
  *Figure 13: Students can view the ATS score of their resume*

- ### Job Listings

  Students can browse job opportunities posted by universities. Listings can be filtered by role and location.

  ![Student dashbaord - Job Listing](./Images/StudentDashboard.png)
  *Figure 14: Students can view jobs created by the university*

  ![Student dashbaord - Job Listing](./Images/StudentApply.png)
  *Figure 14: Students can view the jobs to which they applied and it's status*

- ### Apply to Jobs

  Students can apply to jobs using their saved resume and can track the status of thier jobs.

  ![Student dashbaord - Resume Preview](./Images/ResumePreview.png)
  *Figure 15: Students can review the resume before applying*

  ![Student dashbaord - Job listing student dashboard](./Images/JobListing-page-student.png)
  *Figure 16: Students can list the job applications*

- ### Notifications
  Students receive in-platform notifications whenever a new job is posted by their university.

  ![Student dashbaord - Notification](./Images/Notification.png)
  *Figure 17: Students can get the notification when new job is applied*

- ### Profile
  Students can check their profile and update it there.

  ![Student dashbaord - Profile page](./Images/Profile.png)
  *Figure 18: Students can view and edit their own profile*

## 3. University Admin Dashboard

- ### Create Jobs

  University Admins can create job listings by providing the role, description, required skills and other key details.

  ![University Dashboard - Create Job Posting](./Images/University_Dashboard.png)
  *Figure 19: University can create the job posting*

- ### Job Listing
  University Admins can list all the jobs, update and delete all the jobs.

  ![University Dashboard - Job Listing](./Images/UJobListing.png)
  *Figure 20: University can see all the created job postings*

  ![University Dashboard - Edit job](./Images/UEditJobListing.png)
  *Figure 21: University user can edit the job*

  ![University Dashboard - View Job](./Images/UViewJobListing.png)
   *Figure 22: University user can view the job*

  ![University Dashboard - Delete Job](./Images/UDeleteJobListing.png)
  *Figure 23: University user can delete the job*

- ### Grant access to recruiters
  University Admins can grant an access to third party recruiters to post the jobs, view student applicants, and other things. University Admins have the rights to revoke the access.

  ![University Dashboard - Grant Access to Third party recruiters](./Images/UAccessRequest.png)
  *Figure 24: University user can grant the third party access to recruiters*

## 4. Recruiter Dashboard

- ### Review Applications

  Recruiters can view applications received for the jobs they've posted. Each application includes the resumes of the students that have applied for the job.

  ![Recruiter Dashboard](./Images/RecruiterDashboard.png)
  *Figure 25: Recruiters can see all the jobs, total applications, total applicants and other things*

  ![Recruiter Dashboard](./Images/ACCESS.png)
  *Figure 26: Recruiters can ask for the access*

  ![Recruiter Dashboard](./Images/Rjoblisting.png)
  *Figure 27: Recruiters can see the job listing*

  ![Recruiter Dashboard](./Images/View%20application.png)
  *Figure 28: Recruiters user can view all the applications*


- ### Accept/Reject Applicants
  Recruiters can accept or reject candidates. They can also shortlist applicants for further interview rounds. The application status will be visible to the students in student dashboard

  ![Recruiter Dashboard](./Images/Accpet_Application.png)
  *Figure 29: Recruiters can accept or reject the applications*

## 5. Admin Dashboard

- ### Manage Universities, Students and Recruiters
  Admins can manage the registered universities, students and recruiters. They can edit and delete the data from the db directly from the UI.
  ![Admin Dashboard](./Images/Adminlisting.png)
  *Figure 30: Admins can manage the app users*
