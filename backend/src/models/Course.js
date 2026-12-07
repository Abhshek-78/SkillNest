import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    duration: {
        type: String,
        default: "10 min"
    },
    isPreview: {
        type: Boolean,
        default: false
    }
});

const curriculumSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    duration: {
        type: String,
        default: "30 mins"
    },
    lessons: [lessonSchema]
});

const courseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        instructor: {
            type: String,
            required: true
        },

        instructorBio: {
            type: String,
            default: ""
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        level: {
            type: String,
            enum: ["Beginner", "Intermediate", "Advanced"],
            default: "Beginner"
        },

        format: {
            type: String,
            enum: ["Short Course", "Live Workshop"],
            default: "Short Course"
        },

        duration: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        originalPrice: {
            type: Number,
            default: 0,
            min: 0
        },

        thumbnail: {
            type: String,
            default: ""
        },

        skills: [{
            type: String
        }],

        learningOutcomes: [{
            type: String
        }],

        prerequisites: [{
            type: String
        }],

        curriculum: [curriculumSchema],

        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },

        totalRatings: {
            type: Number,
            default: 0
        },

        enrolledCount: {
            type: Number,
            default: 0
        },

        status: {
            type: String,
            enum: ["draft", "pending", "published", "rejected"],
            default: "draft"
        },

        isFeatured: {
            type: Boolean,
            default: false
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    },
    {
        timestamps: true
    }
);

// Search optimization
courseSchema.index({
    title: "text",
    description: "text",
    category: "text"
});

courseSchema.index({
    status: 1,
    category: 1,
    level: 1
});

const Course = mongoose.model("Course", courseSchema);

export default Course;