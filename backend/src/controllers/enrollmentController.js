import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";

// 1. Enroll student in a course
export const enrollInCourse = async (req, res) => {
    try {
        const { courseId } = req.params;

        // Only students can enroll
        if (req.user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can enroll in courses."
            });
        }

        // Check whether course exists and is published
        const course = await Course.findOne({
            _id: courseId,
            status: "published"
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found or not available."
            });
        }

        // Only free courses are supported in this version
        if (course.price > 0) {
            return res.status(400).json({
                success: false,
                message: "This is a paid course. Payment is required before enrollment."
            });
        }

        // Check existing enrollment
        const existingEnrollment = await Enrollment.findOne({
            student: req.user._id,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(409).json({
                success: false,
                message: "You are already enrolled in this course."
            });
        }

        // Create enrollment
        const enrollment = await Enrollment.create({
            student: req.user._id,
            course: courseId
        });

        // Increase course enrollment count
        await Course.findByIdAndUpdate(courseId, {
            $inc: { enrolledCount: 1 }
        });

        return res.status(201).json({
            success: true,
            message: "Successfully enrolled in the course.",
            enrollment
        });

    } catch (error) {

        // Handle duplicate enrollment caused by simultaneous requests
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You are already enrolled in this course."
            });
        }

        console.error("Enrollment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to enroll in course."
        });
    }
};


// 2. Get all enrollments of logged-in student
export const getMyEnrollments = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can access their enrollments."
            });
        }

        const enrollments = await Enrollment.find({
            student: req.user._id
        })
            .populate("course")
            .sort({ enrolledAt: -1 });

        return res.status(200).json({
            success: true,
            count: enrollments.length,
            enrollments
        });

    } catch (error) {
        console.error("Get Enrollments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch enrollments."
        });
    }
};


// 3. Get individual enrollment details
export const getEnrollmentById = async (req, res) => {
    try {
        const enrollment = await Enrollment.findOne({
            _id: req.params.id,
            student: req.user._id
        }).populate("course");

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Enrollment not found."
            });
        }

        return res.status(200).json({
            success: true,
            enrollment
        });

    } catch (error) {
        console.error("Get Enrollment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch enrollment details."
        });
    }
};


// 4. Update course learning progress
export const updateEnrollmentProgress = async (req, res) => {
    try {
        const { completedLessons } = req.body;

        if (
            !Number.isInteger(completedLessons) ||
            completedLessons < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "completedLessons must be a non-negative integer."
            });
        }

        const enrollment = await Enrollment.findOne({
            _id: req.params.id,
            student: req.user._id
        }).populate("course");

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Enrollment not found."
            });
        }

        const course = enrollment.course;

        // Count all lessons in the course curriculum
        const totalLessons = (course.curriculum || []).reduce(
            (total, section) => total + (section.lessons || []).length,
            0
        );

        if (totalLessons === 0) {
            return res.status(400).json({
                success: false,
                message: "This course does not have any lessons yet."
            });
        }

        if (completedLessons > totalLessons) {
            return res.status(400).json({
                success: false,
                message: `Maximum completed lessons allowed: ${totalLessons}.`
            });
        }

        // Calculate percentage automatically
        const progress = Math.round(
            (completedLessons / totalLessons) * 100
        );

        enrollment.completedLessons = completedLessons;
        enrollment.progress = progress;
        enrollment.status = progress === 100 ? "completed" : "active";
        enrollment.lastAccessedAt = new Date();

        await enrollment.save();

        return res.status(200).json({
            success: true,
            message: "Learning progress updated successfully.",
            enrollment
        });

    } catch (error) {
        console.error("Progress Update Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update learning progress."
        });
    }
};