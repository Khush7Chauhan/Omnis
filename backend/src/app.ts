import "dotenv/config";
import express from "express";
import type { ErrorRequestHandler } from "express";
import { createServer } from "node:http";
import mongoose from "mongoose";
import cors from "cors";
import { connectToSocket } from "./controllers/socketManager.js";
import userRoutes from "./routes/users.routes.js";

const app = express();
const server = createServer(app);

const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
    throw new Error("MONGO_URI environment variable is required");
}

const port = process.env.PORT ? Number(process.env.PORT) : 8000;
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid integer between 1 and 65535");
}

const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

connectToSocket(server, allowedOrigins);

app.set("port", port);
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ limit: "40kb", extended: true }));
app.use("/api/v1/users", userRoutes);

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    const status = typeof error === "object" && error !== null && "status" in error
        ? Number(error.status)
        : 500;
    const message = error instanceof Error ? error.message : "Internal Server Error";
    res.status(status || 500).json({ message });
};

app.use(errorHandler);

const start = async (): Promise<void> => {
    const connectionDb = await mongoose.connect(mongoUri);

    console.log(`MONGO Connected DB Host: ${connectionDb.connection.host}`);
    server.listen(port, () => {
        console.log(`LISTENING ON PORT ${port}`);
    });
};

start().catch((error: unknown) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});