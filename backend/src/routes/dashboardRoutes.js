import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
    getStudentDashboard
} from "../controllers/dashboardController.js";

const router = express.Router();

// Authentication required
router.use(protect);

// Student dashboard
router.get("/", getStudentDashboard);

export default router;