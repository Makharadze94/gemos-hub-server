const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const cors = require("cors");
const express = require("express");
const mongoose = require("mongoose");
const authRouter = require("./routes/auth");
const productsRouter = require("./routes/products");
const apiErrorHandler = require("./api-error-handler");

const app = express();
const port = Number(process.env.PORT || 5001);
const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

if (!mongoUri) {
    throw new Error("MONGODB_URI is required in server/.env.");
}
if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must be set in server/.env and contain at least 32 characters.");
}
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port.");
}

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "16kb" }));
app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);

app.use((_request, response) => {
    response.status(404).json({ error: "API route not found." });
});
app.use(apiErrorHandler);

mongoose.connect(mongoUri, { dbName: process.env.MONGODB_DB || "gemos_hub" })
    .then(() => {
        app.listen(port, () => {
            console.log(`Product API is running at http://localhost:${port}`);
        });
    })
    .catch((error) => {
        console.error(`MongoDB connection failed: ${error.name}${error.code ? ` (${error.code})` : ""}`);
        process.exitCode = 1;
    });
