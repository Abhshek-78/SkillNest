import loadEnvironment from "./config/loadEnvironment.js";
import connectDB from "./config/db.js";
import User from "./models/user.js";
import bcrypt from "bcryptjs";

loadEnvironment();

const createAdmin = async () => {
    try {
        await connectDB();

        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;
        const name = process.env.ADMIN_NAME || "SkillNest Admin";

        if (!email || !password || password.length < 12) {
            throw new Error(
                "Provide ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters)"
            );
        }

        const existingAdmin = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingAdmin) {
            existingAdmin.role = "admin";
            existingAdmin.password = await bcrypt.hash(password, 12);
            existingAdmin.name = name;

            await existingAdmin.save();

            console.log("Existing account promoted to admin.");
        } else {
            const hashedPassword = await bcrypt.hash(password, 12);

            await User.create({
                name,
                email: email.toLowerCase(),
                password: hashedPassword,
                role: "admin"
            });

            console.log("Admin account created successfully.");
        }

        process.exit(0);

    } catch (error) {
        console.error("Admin Creation Failed:", error.message);
        process.exit(1);
    }
};

createAdmin();