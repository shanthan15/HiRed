// routes/JobRoutes.js
import express from 'express';
import AdminController from '../controllers/admin/AdminController.js';
import UniversityController from "../controllers/admin/UniversitiesController.js";
import StudentController from "../controllers/admin/StudentController.js";
import RecruiterController from "../controllers/admin/RecruiterController.js";

const router = express.Router();

router.post("/admin-login", AdminController.Login);

router.get("/list-universities", UniversityController.ListUniversities);
router.put("/universities/:id", UniversityController.UpdateUniversity);
router.delete("/universities/:id", UniversityController.DeleteUniversity);

router.get("/list-students", StudentController.ListStudents);
router.put("/students/:id", StudentController.UpdateStudents);
router.delete("/students/:id", StudentController.DeleteStudents);

router.get("/list-recruiters", RecruiterController.ListRecruiters);
router.put("/recruiters/:id", RecruiterController.UpdateRecruiters);
router.delete("/recruiters/:id", RecruiterController.DeleteRecruiters);


export  {router as AdminRoute};