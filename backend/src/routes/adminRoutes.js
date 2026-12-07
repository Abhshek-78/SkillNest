import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

import {
    createCourse,
    getAdminCourses,
    updateCourse,
    deleteCourse
} from "../controllers/courseController.js";

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(adminOnly);

// Course management
router.post("/courses", createCourse);

router.get("/courses", getAdminCourses);

router.put("/courses/:id", updateCourse);

router.delete("/courses/:id", deleteCourse);

export default router;