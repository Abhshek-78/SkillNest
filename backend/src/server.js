import loadEnvironment from "./config/loadEnvironment.js";

loadEnvironment();

const { default: app } = await import("./app.js");
const { default: connectDB } = await import("./config/db.js");
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        const requiredEnvironmentVariables = ["MONGO_URI", "JWT_SECRET"];

        if (process.env.NODE_ENV === "production") {
            requiredEnvironmentVariables.push("CLIENT_URL");
        }

        const missingEnvironmentVariables = requiredEnvironmentVariables.filter(
            (key) => !process.env[key]
        );

        if (missingEnvironmentVariables.length > 0) {
            throw new Error(
                `Missing required environment variables: ${missingEnvironmentVariables.join(", ")}`
            );
        }

        if (
            process.env.NODE_ENV === "production" &&
            process.env.JWT_SECRET.length < 32
        ) {
            throw new Error("JWT_SECRET must be at least 32 characters in production.");
        }

        if (process.env.NODE_ENV === "production") {
            const clientOrigins = process.env.CLIENT_URL
                .split(",")
                .map((origin) => origin.trim())
                .filter(Boolean);

            const invalidOrigins = clientOrigins.filter((origin) => {
                try {
                    const parsedOrigin = new URL(origin);
                    return parsedOrigin.protocol !== "https:" ||
                        parsedOrigin.origin !== origin;
                } catch {
                    return true;
                }
            });

            if (clientOrigins.length === 0 || invalidOrigins.length > 0) {
                throw new Error(
                    "CLIENT_URL must contain one or more valid HTTPS origins without paths."
                );
            }
        }

        // Connect database first
        await connectDB();

        // Start Express server
        app.listen(PORT, "0.0.0.0", () => {
            console.log("--------------------------------");
            console.log("       SKILLNEST BACKEND");
            console.log("--------------------------------");
            console.log(`Server running on port ${PORT}`);
            console.log(`Environment: ${process.env.NODE_ENV}`);
            console.log("--------------------------------");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();