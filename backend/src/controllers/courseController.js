import Course from "../models/Course.js";

// ======================================
// GET ALL PUBLISHED COURSES
// ======================================

export const getCourses = async (req, res) => {
    try {
        const {
            search,
            category,
            level,
            format,
            minPrice,
            maxPrice,
            sort,
            page = 1,
            limit = 9
        } = req.query;

        const filter = {
            status: "published"
        };

        // Search
        if (search) {
            filter.$text = { $search: search };
        }

        // Category filter
        if (category) {
            filter.category = category;
        }

        // Level filter
        if (level) {
            filter.level = level;
        }

        // Format filter
        if (format) {
            filter.format = format;
        }

        // Price filter
        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.price = {};

            if (minPrice !== undefined) {
                filter.price.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                filter.price.$lte = Number(maxPrice);
            }
        }

        // Sorting
        let sortOption = { createdAt: -1 };

        if (sort === "popular") {
            sortOption = { enrolledCount: -1 };
        } else if (sort === "price-low") {
            sortOption = { price: 1 };
        } else if (sort === "price-high") {
            sortOption = { price: -1 };
        } else if (sort === "rating") {
            sortOption = { rating: -1 };
        }

        // Pagination validation
        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, Number(limit) || 9));

        const skip = (currentPage - 1) * pageLimit;

        const [courses, totalCourses] = await Promise.all([
            Course.find(filter)
                .sort(sortOption)
                .skip(skip)
                .limit(pageLimit),

            Course.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            totalCourses,
            currentPage,
            totalPages: Math.ceil(totalCourses / pageLimit),
            courses
        });

    } catch (error) {
        console.error("Get Courses Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch courses"
        });
    }
};


// ======================================
// GET SINGLE COURSE
// ======================================

export const getCourseById = async (req, res) => {
    try {
        const course = await Course.findOne({
            _id: req.params.id,
            status: "published"
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        res.status(200).json({
            success: true,
            course
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid course ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to fetch course"
        });
    }
};


// ======================================
// GET FEATURED COURSES
// ======================================

export const getFeaturedCourses = async (req, res) => {
    try {
        const courses = await Course.find({
            status: "published",
            isFeatured: true
        })
            .sort({ createdAt: -1 })
            .limit(6);

        res.status(200).json({
            success: true,
            courses
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch featured courses"
        });
    }
};


// ======================================
// ADMIN: CREATE COURSE
// ======================================

export const createCourse = async (req, res) => {
    try {
        const {
            title,
            description,
            instructor,
            instructorBio,
            category,
            level,
            format,
            duration,
            price,
            originalPrice,
            thumbnail,
            skills,
            learningOutcomes,
            prerequisites,
            curriculum,
            status,
            isFeatured
        } = req.body;

        if (
            !title ||
            !description ||
            !instructor ||
            !category ||
            !duration ||
            price === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required course fields"
            });
        }

        if (
            !Number.isFinite(Number(price)) ||
            Number(price) < 0 ||
            (originalPrice !== undefined &&
                (!Number.isFinite(Number(originalPrice)) ||
                    Number(originalPrice) < 0))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid course price"
            });
        }

        if (originalPrice !== undefined &&
            Number(originalPrice) < Number(price)) {
            return res.status(400).json({
                success: false,
                message: "Original price cannot be less than current price"
            });
        }

        const course = await Course.create({
            title,
            description,
            instructor,
            instructorBio,
            category,
            level,
            format,
            duration,
            price,
            originalPrice,
            thumbnail,
            skills,
            learningOutcomes,
            prerequisites,
            curriculum,
            status,
            isFeatured,
            createdBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Course created successfully",
            course
        });

    } catch (error) {
        console.error("Create Course Error:", error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ======================================
// ADMIN: GET ALL COURSES
// ======================================

export const getAdminCourses = async (req, res) => {
    try {
        const { status, search, page = 1, limit = 10 } = req.query;

        const filter = {};

        if (status) {
            filter.status = status;
        }

        if (search) {
            filter.title = {
                $regex: search,
                $options: "i"
            };
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

        const [courses, totalCourses] = await Promise.all([
            Course.find(filter)
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * pageLimit)
                .limit(pageLimit),

            Course.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            totalCourses,
            currentPage,
            totalPages: Math.ceil(totalCourses / pageLimit),
            courses
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch admin courses"
        });
    }
};


// ======================================
// ADMIN: UPDATE COURSE
// ======================================

export const updateCourse = async (req, res) => {
    try {
        const allowedFields = [
            "title",
            "description",
            "instructor",
            "instructorBio",
            "category",
            "level",
            "format",
            "duration",
            "price",
            "originalPrice",
            "thumbnail",
            "skills",
            "learningOutcomes",
            "prerequisites",
            "curriculum",
            "status",
            "isFeatured"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }

        if (
            updates.price !== undefined &&
            (!Number.isFinite(Number(updates.price)) ||
                Number(updates.price) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid course price"
            });
        }

        if (
            updates.originalPrice !== undefined &&
            (!Number.isFinite(Number(updates.originalPrice)) ||
                Number(updates.originalPrice) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid original price"
            });
        }

        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        Object.assign(course, updates);

        if (course.originalPrice < course.price) {
            return res.status(400).json({
                success: false,
                message: "Original price cannot be less than current price"
            });
        }

        await course.save();

        res.status(200).json({
            success: true,
            message: "Course updated successfully",
            course
        });

    } catch (error) {
        console.error("Update Course Error:", error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ======================================
// ADMIN: DELETE COURSE
// ======================================

export const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        await course.deleteOne();

        res.status(200).json({
            success: true,
            message: "Course deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete course"
        });
    }
};