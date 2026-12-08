import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const backendRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const loadEnvironment = () => {
    dotenv.config({ path: resolve(backendRoot, ".env") });
    dotenv.config({ path: resolve(backendRoot, "src/.env") });
};

export default loadEnvironment;
