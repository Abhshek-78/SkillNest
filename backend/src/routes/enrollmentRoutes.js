import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
    enrollInCourse,
    getMyEnrollments,
    getEnrollmentById,
    updateEnrollmentProgress
} from "../controllers/enrollmentController.js";

const router = express.Router();

// All enrollment routes require authentication
router.use(protect);

// Enroll in a course
router.post("/:courseId", enrollInCourse);

// Get logged-in student's enrollments
router.get("/my", getMyEnrollments);

// Get individual enrollment
router.get("/:id", getEnrollmentById);

// Update learning progress
router.patch("/:id/progress", updateEnrollmentProgress);

export default router;