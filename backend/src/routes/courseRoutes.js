 import express from "express";

import {
    getCourses,
    getCourseById,
    getFeaturedCourses
} from "../controllers/courseController.js";

const router = express.Router();

// Featured courses
router.get("/featured", getFeaturedCourses);

// All published courses
router.get("/", getCourses);

// Single course details
router.get("/:id", getCourseById);

export default router;