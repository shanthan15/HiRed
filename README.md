<p align='center' style='margin-top:20px'>
 
  <img src='hired/src/assets/logo.png' alt='code coverage' height='80' >

</p>
 Hired 🎓💼

## Table of Contents

- [About the Project](#about-the-project)
- [Features](#features)
- [Dependencies](#dependencies)
  - [Frontend Dependencies](#frontend-dependencies)
  - [Backend Dependencies](#backend-dependencies)
- [Usage Scenario](#usage-scenario)
- [Build and Deployment](#build-and-deployment)
  - [Backend](#backend)
  - [Frontend](#frontend)
- [Test-Driven Development](#test-driven-development)
- [Steps to Contribute](#steps-to-contribute)

---

## About the Project

**Hired** is a full-featured job portal platform built for students, universities, and recruiters. Designed to streamline recruitment workflows in academic environments, it allows universities to publish jobs and internships, students to apply and track applications, and recruiters to manage applicants—all in one centralized system.

---

## Features

- 🎓 **University Job Posting** – Universities can create and manage job/internship listings.
- 👩‍🎓 **Student Dashboard** – Apply to jobs, generate resumes via LinkedIn, and track ATS scores.
- 📄 **Resume Builder** – Auto-generate modern, professional resumes using LinkedIn data.
- 🔍 **ATS Compatibility Checker** – Evaluate how closely a resume matches a job description.
- 🧑‍💼 **Recruiter Dashboard** – Review and manage applications, send notifications, and schedule interviews.
- 📧 **Notifications** – Real-time updates on application status, interview invites, and more.

---

## Dependencies

## 📦 Frontend Dependencies

| Dependency                      | Version  | Description                                                             | Installation Command                               |
| ------------------------------- | -------- | ----------------------------------------------------------------------- | -------------------------------------------------- |
| `@emotion/react`                | ^11.14.0 | Library for writing CSS styles with JavaScript using Emotion            | `npm install @emotion/react@^11.14.0`              |
| `@emotion/styled`               | ^11.14.0 | Styled component syntax for Emotion styling library                     | `npm install @emotion/styled@^11.14.0`             |
| `@fortawesome/fontawesome-free` | ^6.7.2   | Free version of Font Awesome icons                                      | `npm install @fortawesome/fontawesome-free@^6.7.2` |
| `@mui/icons-material`           | ^6.4.4   | Material Design icons for MUI                                           | `npm install @mui/icons-material@^6.4.4`           |
| `@mui/material`                 | ^6.4.4   | React components for faster and easier web development with Material UI | `npm install @mui/material@^6.4.4`                 |
| `@mui/styled-engine-sc`         | ^6.4.3   | Styled-components based styling engine for MUI                          | `npm install @mui/styled-engine-sc@^6.4.3`         |
| `axios`                         | ^1.7.9   | Promise-based HTTP client for the browser and Node.js                   | `npm install axios@^1.7.9`                         |
| `bootstrap`                     | ^5.3.3   | Popular HTML, CSS, and JS framework for responsive web design           | `npm install bootstrap@^5.3.3`                     |
| `cra-template`                  | 1.2.0    | Official base template for Create React App                             | `npm install cra-template@1.2.0`                   |
| `firebase`                      | ^11.2.0  | Google's platform for building web and mobile applications              | `npm install firebase@^11.2.0`                     |
| `framer-motion`                 | ^12.4.7  | A production-ready motion library for React                             | `npm install framer-motion@^12.4.7`                |
| `jwt-decode`                    | ^4.0.0   | Decode JSON Web Tokens (JWT) in the browser                             | `npm install jwt-decode@^4.0.0`                    |
| `pdf-viewer-reactjs`            | ^2.2.3   | Component to display PDFs in React applications                         | `npm install pdf-viewer-reactjs@^2.2.3`            |
| `postcss-svgo`                  | ^7.0.1   | PostCSS plugin to optimize SVG with SVGO                                | `npm install postcss-svgo@^7.0.1`                  |
| `react`                         | ^19.0.0  | Library for building user interfaces                                    | `npm install react@^19.0.0`                        |
| `react-bootstrap`               | ^2.10.9  | Bootstrap components built with React                                   | `npm install react-bootstrap@^2.10.9`              |
| `react-dom`                     | ^19.0.0  | Entry point of the DOM-related rendering paths for React                | `npm install react-dom@^19.0.0`                    |
| `react-hook-form`               | ^7.54.2  | Performant, flexible, and extensible forms with easy-to-use validation  | `npm install react-hook-form@^7.54.2`              |
| `react-icons`                   | ^5.4.0   | Popular icons as React components                                       | `npm install react-icons@^5.4.0`                   |
| `react-modal`                   | ^3.16.3  | Accessible modal dialog component for React                             | `npm install react-modal@^3.16.3`                  |
| `react-pdftotext`               | ^1.3.4   | Extracts text from PDF files in React applications                      | `npm install react-pdftotext@^1.3.4`               |
| `react-router-dom`              | ^7.1.5   | DOM bindings for React Router for client-side routing                   | `npm install react-router-dom@^7.1.5`              |
| `react-scripts`                 | 5.0.1    | Configuration and scripts for Create React App                          | `npm install react-scripts@5.0.1`                  |
| `sonarqube-scanner`             | ^4.2.6   | Scanner for integrating with SonarQube for code quality analysis        | `npm install sonarqube-scanner@^4.2.6`             |
| `styled-components`             | ^6.1.15  | Use ES6 and tagged template literals to style React components          | `npm install styled-components@^6.1.15`            |
| `web-vitals`                    | ^4.2.4   | Measures performance metrics for web applications                       | `npm install web-vitals@^4.2.4`                    |

## 🛠️ Backend Dependencies

| Dependency                | Version      | Description                                                             | Installation Command                         |
| ------------------------- | ------------ | ----------------------------------------------------------------------- | -------------------------------------------- |
| `@magic-sdk/admin`        | ^2.4.1       | Admin SDK for managing Magic.link users and tokens                      | `npm install @magic-sdk/admin@^2.4.1`        |
| `bcrypt`                  | ^5.1.1       | Library for hashing and comparing passwords securely                    | `npm install bcrypt@^5.1.1`                  |
| `cookie-session`          | ^2.1.0       | Cookie-based session middleware for Express                             | `npm install cookie-session@^2.1.0`          |
| `cors`                    | ^2.8.5       | Express middleware to enable CORS (Cross-Origin Resource Sharing)       | `npm install cors@^2.8.5`                    |
| `dotenv`                  | ^16.4.7      | Loads environment variables from a .env file into process.env           | `npm install dotenv@^16.4.7`                 |
| `express`                 | ^4.21.2      | Fast, minimalist web framework for Node.js                              | `npm install express@^4.21.2`                |
| `express-session`         | ^1.18.1      | Session middleware for Express using server-side storage                | `npm install express-session@^1.18.1`        |
| `google-auth-library`     | ^9.15.1      | Google authentication and authorization library for Node.js             | `npm install google-auth-library@^9.15.1`    |
| `jsonwebtoken`            | ^9.0.2       | Implementation of JSON Web Tokens (JWT) for authentication              | `npm install jsonwebtoken@^9.0.2`            |
| `mongodb-memory-server`   | ^10.1.4      | Spins up an actual/real MongoDB Server programmatically for testing     | `npm install mongodb-memory-server@^10.1.4`  |
| `mongoose`                | ^8.11.0      | Elegant MongoDB object modeling for Node.js                             | `npm install mongoose@^8.11.0`               |
| `mongoose-sequence`       | ^6.0.1       | Auto-increment plugin for Mongoose schemas                              | `npm install mongoose-sequence@^6.0.1`       |
| `multer`                  | ^1.4.5-lts.1 | Middleware for handling multipart/form-data, primarily for file uploads | `npm install multer@^1.4.5-lts.1`            |
| `natural`                 | ^8.0.1       | Natural language processing library for Node.js                         | `npm install natural@^8.0.1`                 |
| `node-latex`              | ^3.1.0       | Compiles LaTeX documents from Node.js                                   | `npm install node-latex@^3.1.0`              |
| `nodemailer`              | ^6.10.0      | Send emails from Node.js applications                                   | `npm install nodemailer@^6.10.0`             |
| `nodemon`                 | ^3.1.9       | Restarts a Node.js app when file changes are detected                   | `npm install nodemon@^3.1.9`                 |
| `openai`                  | ^4.84.0      | Client library for accessing OpenAI's GPT and other models              | `npm install openai@^4.84.0`                 |
| `passport`                | ^0.7.0       | Authentication middleware for Node.js                                   | `npm install passport@^0.7.0`                |
| `passport-google-oauth20` | ^2.0.0       | Google OAuth 2.0 strategy for Passport                                  | `npm install passport-google-oauth20@^2.0.0` |
| `pdf-parse`               | ^1.1.1       | PDF parsing and text extraction module for Node.js                      | `npm install pdf-parse@^1.1.1`               |
| `sonarqube-scanner`       | ^4.2.6       | Scanner for integrating with SonarQube for code quality analysis        | `npm install sonarqube-scanner@^4.2.6`       |
| `@babel/core`             | ^7.26.10     | Core Babel compiler for transforming JavaScript                         | `npm install @babel/core@^7.26.10`           |
| `@babel/preset-env`       | ^7.26.9      | Babel preset to compile ES6+ down to ES5                                | `npm install @babel/preset-env@^7.26.9`      |
| `@babel/register`         | ^7.25.9      | Babel require hook to compile files on the fly                          | `npm install @babel/register@^7.25.9`        |
| `@jest/globals`           | ^29.7.0      | Globals for Jest testing framework                                      | `npm install @jest/globals@^29.7.0`          |
| `@types/jest`             | ^29.5.14     | TypeScript type definitions for Jest                                    | `npm install @types/jest@^29.5.14`           |
| `babel-jest`              | ^29.7.0      | Jest plugin for Babel integration                                       | `npm install babel-jest@^29.7.0`             |
| `jest`                    | ^29.7.0      | Delightful JavaScript testing framework                                 | `npm install jest@^29.7.0`                   |
| `supertest`               | ^7.0.0       | Super-agent driven library for testing HTTP servers                     | `npm install supertest@^7.0.0`               |
| `ts-jest`                 | ^29.2.6      | Jest transformer for TypeScript support                                 | `npm install ts-jest@^29.2.6`                |

### 🔧 Required Tools and Libraries

- **Node.js (v16 or above)** – JavaScript runtime environment for backend development
- **npm** – Node package manager to install dependencies
- **MongoDB** – NoSQL database used for storing application data
- **React.js** – Frontend library for building interactive UIs
- **Git** – Version control system for tracking changes and collaboration
- **Postman** – API testing tool (optional but recommended for development)
- **VS Code** – Recommended code editor for full-stack JavaScript development

## 📦 Installing Dependencies

To install all dependencies for both frontend and backend in this MERN stack project:

### 🖥️ Backend

Navigate to the backend(hired-server) folder and install dependencies:

```bash
cd hired-server
npm install
```

### 🖥️ Frontend

Navigate to the frontend folder(hired) and install dependencies:

```bash
cd hired
npm install
```

## Usage Scenario

## 1. User Authentication

- ### Registration

  Students can register on the platform using their university-issued credentials. During registration, they provide their personal information and verify their identity via email. Recruiters can also register using a secure signup form. Also students would need to select their university to view jobs as per their university.

- ### Login

  Once registered, users can log in using their email and password. Students, admins and recruiters will be directed to their respective dashboards upon successful login.

- ### Forgot Password
  If a user forgets their password, they can reset it via the "Forgot Password" link. A secure reset link will be sent to their registered email.

---

## 2. Student Dashboard

- ### Resume Builder

  Students can create a professional resume directly on the platform using a form or by importing their LinkedIn profile. The resume is saved and can be previewed before applying to jobs.

- ### ATS Score Checker

  After uploading or generating a resume, students can input their resume to calculate their ATS score. This helps them assess what needs to be improved in their resume.

- ### Job Listings

  Students can browse job opportunities posted by universities. Listings can be filtered by role and location.

- ### Apply to Jobs

  Students can apply to jobs using their saved resume and can track the status of thier jobs.

- ### Notifications
  Students receive in-platform notifications whenever a new job is posted by their university.

---

## 3. Admin Dashboard

- ### Post Job Listings

  Admins can create job listings by providing the role, description, required skills and other key details.

- ### Manage Applications
  Admins can view all applications submitted by students and manage them as per their requirements by looking at their resumes.

---

## 4. Recruiter Dashboard

- ### Review Applications

  Recruiters can view applications received for the jobs they've posted. Each application includes the resumes of the students that have applied for the job.

- ### Accept/Reject Applicants
  Recruiters can accept or reject candidates. They can also shortlist applicants for further interview rounds.

---

## 🚀 Build and Deployment

This project uses the **MERN Stack** – MongoDB, Express.js, React.js, Node.js and pdflatex(miktek compiler or any latex compiler).

---

### 🔧 Backend (Node + MongoDB + Pdflatex compiler)

#### 1. Clone the Repository

```bash
git clone https://git.cs.dal.ca/courses/2025-winter/csci-5308/group09
```

#### 2. Navigate to the backend directory

```bash
cd hired-server
```

#### 3. Install Dependencies

```bash
npm install
```

#### 4. Set Environment Variables

Create a `.env` file in the hired-backend directory with the following content:

```bash
DBURL=
SECRET_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
EMAIL=
PASSWORD=
REACT_APP_BACK_END_API_URL=
REACT_APP_FRONT_END_API_URL=
PORT=
OPENAI_API_KEY=
REACT_APP_PROXYCURL_URL=
REACT_APP_PROXYCURL_TOKEN=
```

#### 5. Installing the latex compiler on server

##### Windows

To install a basic TeX/LaTeX system on Windows, download and run this installer.

https://miktex.org/download/ctan/systems/win32/miktex/setup/windows-x64/basic-miktex-24.1-x64.exe

##### Mac

To set up a TeX/LaTeX system on macOS, download and open this disk image. Then drag the MiKTeX icon onto the Applications folder.

https://miktex.org/download/ctan/systems/win32/miktex/setup/darwin-x86_64/miktex-22.1-darwin-x86_64.dmg

##### Linux

###### a. Register GPG Key

To register the GPG key for MiKTeX, run the following command:

```bash
curl -fsSL https://miktex.org/download/key | sudo tee /usr/share/keyrings/miktex-keyring.asc > /dev/null
```

###### b. Register Installation Source

Choose the appropriate command based on your Ubuntu version:

- **Ubuntu 24.04 LTS (Noble Numbat):**

  ```bash
  echo "deb [signed-by=/usr/share/keyrings/miktex-keyring.asc] https://miktex.org/download/ubuntu noble universe" | sudo tee /etc/apt/sources.list.d/miktex.list
  ```

- **Ubuntu 22.04 LTS (Jammy Jellyfish):**

  ```bash
  echo "deb [signed-by=/usr/share/keyrings/miktex-keyring.asc] https://miktex.org/download/ubuntu jammy universe" | sudo tee /etc/apt/sources.list.d/miktex.list
  ```

- **Ubuntu 20.04 LTS (Focal Fossa):**
  ```bash
  echo "deb [signed-by=/usr/share/keyrings/miktex-keyring.asc] https://miktex.org/download/ubuntu focal universe" | sudo tee /etc/apt/sources.list.d/miktex.list
  ```

###### c. Install MiKTeX

Update your package list and install MiKTeX:

```bash
sudo apt-get update
sudo apt-get install miktex
```

###### d. Finish the Setup

Before using MiKTeX, complete the setup. You can either use the **MiKTeX Console** or the command line:

```bash
miktexsetup
```

#### 6. Run the Backend Server

```bash
npm start
```

🌐 Frontend (React)

#### 1. Clone the Repository

```bash
git clone https://git.cs.dal.ca/courses/2025-winter/csci-5308/group09
```

#### 2. Navigate to the frontend directory

```bash
cd hired
```

#### 3. Install Dependencies

```bash
npm install
```

#### 4. Set Environment Variables

Create a `.env` file in the hired-frontend directory with the following content:

```bash
REACT_APP_API_URL=
```

This connects the frontend to your backend API.

#### 5. Start the Frontend Development Server

```bash
npm start
```

Frontend will run at:

```bash
http://localhost:3000
```

🧪 Running Tests

Backend Tests

```bash
npm test
```

🌍 Access the Application

Frontend (Dashboard):

```bash
http://localhost:3000
```

Backend (API Base URL):

```bash
http://localhost:5000
```

---

## ✅ Test-Driven Development

- We adopted a **Test-Driven Development (TDD)** approach starting from commit `700ae793` in the HirED project repository.
- From this point forward, we began writing **unit and integration tests** before implementing core functionalities, especially for key backend services like:

  - Resume Parsing
  - Job Application Handling
  - Notification Services
  - LinkedIn resume generation

- While earlier commits may not reflect test-first design, all critical modules developed after `700ae793` follow a **test-first strategy**.
- We used **Jest** for backend testing, enabling us to:

  - Validate API responses
  - Mock database interactions using `mongodb-memory-server`
  - Assert business logic for resume scoring and job workflows

  ## TDD Commit Hash

  | Modules            | Before Commit                                                                                                                                        | After Commit                                                                                                                                         |
  | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Linkedln Retreival | [fa8afb80](https://git.cs.dal.ca/courses/2025-winter/csci-5308/group09/-/merge_requests/74/diffs?commit_id=fa8afb803a9dc9b2c1cc2bc1d78ca7b257a872f2) | [1b6f1b3d](https://git.cs.dal.ca/courses/2025-winter/csci-5308/group09/-/merge_requests/74/diffs?commit_id=1b6f1b3d6984549322d77f65a11d70f85eeb6baa) |

---

## ✅ Test Coverage

In the HirED backend, we emphasized robust test coverage, especially for core service files that handle critical workflows.  
The test suite includes **unit and integration tests** for services such as:

- Job Posting
- Application Processing
- Resume Parsing & ATS Scoring
- Notifications

Using **Jest**, we validated business logic, database interactions, and API response consistency.

After executing the test suites, we achieved 83% coverage for the backend codebase:

 <p align='center' style='margin-top:20px'>
 
  <img src='hired/src/assets/coverage.jpeg' alt='code coverage' height='400px' >

</p>

Test coverage reports can be regenerated using:

```bash
npm test
```

---

## Metrics and Examples

---

## Steps to Contribute

1. **Fork the Repository**
   - Click the `Fork` button at the top-right corner of this repository on GitHub.
   - This will create a copy of the repository under your GitHub account.
2. **Clone the Fork**
   - Clone the forked repository to your local machine using:
     ```bash
     git clone https://github.com/<your-username>/<repository-name>.git
     ```
   - Navigate to the project directory:
     ```bash
     cd <repository-name>
     ```
3. **Create a Branch**
   - Create a new branch for your feature:
     ```bash
     git checkout -b <branch-name>
     ```
4. **Make Changes**

   - Implement your changes or additions to the codebase.

5. **Commit Your Changes**

   - Stage your changes:
     ```bash
     git add .
     ```
   - Commit your changes:
     ```bash
     git commit -m "Feat/Fix: [brief description of changes]"
     ```

6. **Push Changes to Your Fork**

   - Push your branch to your forked repository:
     ```bash
     git push origin <branch-name>
     ```

7. **Create a Pull Request**
   - Navigate to the original repository on GitHub.
   - Click the `New Pull Request` button.
   - Select your branch and provide a detailed description of the changes you made.
   - Submit the pull request for review.
