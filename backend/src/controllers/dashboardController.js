import Enrollment from "../models/Enrollment.js";

// Get student dashboard data
export const getStudentDashboard = async (req, res) => {
    try {
        // Only students can access the student dashboard
        if (req.user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can access this dashboard."
            });
        }

        // Fetch all enrollments belonging to the logged-in student
        const enrollments = await Enrollment.find({
            student: req.user._id
        })
            .populate(
                "course",
                "title description thumbnail instructor category level duration price rating curriculum"
            )
            .sort({ lastAccessedAt: -1 });

        // Remove enrollments whose course may have been deleted
        const validEnrollments = enrollments.filter(
            enrollment => enrollment.course !== null
        );

        // Calculate dashboard statistics
        const totalCourses = validEnrollments.length;

        const activeCourses = validEnrollments.filter(
            enrollment => enrollment.status === "active"
        );

        const completedCourses = validEnrollments.filter(
            enrollment => enrollment.status === "completed"
        );

        const totalProgress = validEnrollments.reduce(
            (total, enrollment) => total + enrollment.progress,
            0
        );

        const overallProgress = totalCourses > 0
            ? Math.round(totalProgress / totalCourses)
            : 0;

        // Recently accessed courses
        const recentActivity = validEnrollments
            .slice(0, 5)
            .map(enrollment => ({
                enrollmentId: enrollment._id,
                course: enrollment.course,
                progress: enrollment.progress,
                status: enrollment.status,
                lastAccessedAt: enrollment.lastAccessedAt
            }));

        // Find the most recently accessed active course
        const continueLearning = activeCourses.length > 0
            ? {
                enrollmentId: activeCourses[0]._id,
                course: activeCourses[0].course,
                progress: activeCourses[0].progress,
                completedLessons: activeCourses[0].completedLessons,
                lastAccessedAt: activeCourses[0].lastAccessedAt
            }
            : null;

        return res.status(200).json({
            success: true,
            message: "Student dashboard fetched successfully.",

            dashboard: {
                statistics: {
                    totalCourses,
                    activeCourses: activeCourses.length,
                    completedCourses: completedCourses.length,
                    overallProgress
                },

                recentActivity,

                continueLearning
            }
        });

    } catch (error) {
        console.error("Student Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch student dashboard."
        });
    }
};