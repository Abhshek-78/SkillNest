import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true
        },

        enrolledAt: {
            type: Date,
            default: Date.now
        },

        status: {
            type: String,
            enum: ["active", "completed"],
            default: "active"
        },

        progress: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        },

        completedLessons: {
            type: Number,
            default: 0,
            min: 0
        },

        lastAccessedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// One student can enroll in a course only once.
enrollmentSchema.index(
    { student: 1, course: 1 },
    { unique: true }
);

const Enrollment = mongoose.model("Enrollment", enrollmentSchema);

export default Enrollment;