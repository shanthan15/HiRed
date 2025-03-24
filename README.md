# Hired - Job Posting Platform

## Overview
Hired is a job posting platform designed for universities and companies to manage job listings, review applications, and streamline recruitment. It enables recruiters to access, manage, and evaluate applicants efficiently. The system ranks applicants from most to least eligible based on ATS (Applicant Tracking System) scoring.

Third party recruiters can also access for the university or the company to be able to post and manage the jobs on behalf of that university. Admin of the university can remove the access to the third party recruiters.

Students can create an account, browse job postings specific to their university or company, and apply for jobs. They can generate ATS-friendly resumes (Generated through LLM Model), upload existing resumes, or provide a LinkedIn URL for resume generation, and our software will automatically create the resume out of your linkedin profile. The system also evaluates resumes, providing ATS scores and suggestions for improvement.

## Features
- **For Recruiters:**
  - Create, manage, and review job postings.
  - View and sort job applications based on eligibility.
  - Request access to job postings and applicant information.

- **For Students:**
  - Create an account and browse job listings.
  - Apply for jobs within their university or company.
  - Generate ATS-friendly resumes or upload an existing one.
  - Get ATS score and suggestions for resume improvements.

- **Additional Features:**
  - CI/CD pipeline for automatic build, testing, code quality checks, and deployment.
  - Secure authentication using Google OAuth and other security mechanisms.
  - Code smell detection using SonarQube.
  - Resume generation and ATS scoring using OpenAI LLM models.

## Tech Stack
- **Frontend:** React, MUI, Bootstrap 5, Styled Components, Axios, Firebase, Framer Motion, React Icons
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, Passport.js, JWT, Google-auth-library, Nodemailer, Node-latex, OpenAI, Bcrypt
- **Additional Libraries & Tools:**
  - OpenAI API (resume scoring and ATS improvements)
  - PDF parsing
  - SonarQube (code smell detection)
  - CI/CD pipelines (for automated testing and deployment)

## Installation
### Prerequisites
Ensure you have the following installed:
- Node.js
- MongoDB
- SonarQube (for code smell detection, optional)

### Backend Setup
```bash
# Clone the repository
git clone https://github.com/your-repo/hired.git
cd hired-server

# Install dependencies
npm install

# Start the backend server
nodemon start
```

### Environment File Set Up
Copy the content of the example.txt into .env file and add the value.

### Frontend Setup
```bash
cd hired

# Install dependencies
npm install

# Start the frontend application
npm run start
```

### Running Tests
Run unit tests and integration tests using Jest and Supertest:
```bash
cd hired-server
npm test
```

### Linting & Code Quality Checks
Sonarqube code scan result is pushing to the sonarqube account from where we can download the code smells report.

## CI/CD Pipeline
The project includes a CI/CD pipeline that:
- Builds the application
- Runs automated tests
- Detects code smells using SonarQube
- Deploys the application to the server

## Contributing
1. Fork the repository.
2. Create a new branch: `git checkout -b feature-branch`
3. Commit your changes: `git commit -m 'Add new feature'`
4. Push to the branch: `git push origin feature-branch`
5. Submit a pull request.

## License
This project is licensed under the MIT License.

## Contact
For any inquiries, please reach out to Vishvesh Patel at vs548739@dal.ca.