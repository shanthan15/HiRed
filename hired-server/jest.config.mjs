export default {
  preset: 'ts-jest/presets/js-with-ts-esm', //  Handle ES modules in JavaScript and TypeScript
 
  testEnvironment: 'node',
 
  moduleFileExtensions: ['js', 'jsx', 'ts', 'tsx', 'json', 'node'], // File extensions to look for
 
  testTimeout: 30000, // Set timeout to 30s
 
 
  transform: {
    '^.+\\.m?jsx?$': 'babel-jest', // Transform .js, .jsx, and .mjs files with Babel
  },
 
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1', // Allow importing .js files without specifying the extension
  },
 
  collectCoverage: true, // Enable coverage collection
  // collectCoverageFrom: [
  //   '**/*.js', // Include all JavaScript files in coverage
  //   '!**/node_modules/**', // Exclude node_modules
  //   '!**/vendor/**',
  //   '!**/coverage/**',
  //   '!**/jest.config.js',
  //   '!**/tests/**', // Exclude test files themselves (unless you want to test tests)
  //   '!**/index.js',  // Exclude your main entry point
  //   '!**/models/**', //Exclude models folder. Mongoose models are more data definitions than runtime code, and testing them doesn't provide as much value,
  //   '!**/middleware/**' //Exclude middlewares folder
  // ],  
    // Only collect coverage from these specific files:
    collectCoverageFrom: [
      'controllers/notifications.js',
      'controllers/resumeController.js',
      'service/JobService.js',
      'services/accessRequestService.js',
      'services/universityService.js',
      'services/recruiterJobService.js',
      'services/RecruiterStudentService.js',
      'controllers/admin/AdminController.js',
      'services/recruiterAuthService.js',
      'controllers/admin/RecruiterController.js',
      'controllers/admin/StudentController.js',
      'controllers/admin/UniversitiesController.js',
      'service/notificationservice.js',
      'controllers/accessRequestController.js',
      'controllers/JobController.js',
      'controllers/RecruiterJobController.js',
      'controllers/RecruiterStudentController.js',
      'controllers/StudentController.js',
      'controllers/UniversityController.js',
      'controllers/contactController.js',
      'controllers/gauthController.js',
      'controllers/recruiterApplyJobController.js',
      'controllers/recruiterAuthController.js',
      'controllers/recruiterJobController.js',
      'controllers/recruiterStudentController.js',
      'controllers/universityAccessRequestController.js',
      'controllers/universityRecruiterController.js',
      'controllers/universityPasswordController.js',
      'controllers/universityLoginSignupController.js',
      'controllers/studentProfileController.js',
      'controllers/studentPasswordController.js',
      'controllers/studentJobController.js',
      'controllers/NotificationController.js',
      'controllers/resumeUploadController.js'
    ],
 
    coverageReporters: ['html', 'text', 'text-summary', 'cobertura'],
 
    // Optional: Keep or adjust existing exclusions if needed
    // transformIgnorePatterns: ['/node_modules/'], // if using Babel/ESM setup
 
 
 
  coverageReporters: ['html', 'text', 'text-summary', 'cobertura'],
 
  testPathIgnorePatterns: ['<rootDir>/node_modules/'],
  // Other Jest configurations...
};
 