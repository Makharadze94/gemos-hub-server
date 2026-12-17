function apiErrorHandler(error, _request, response, next) {
    if (response.headersSent) return next(error);

    if (error.type === "entity.parse.failed") {
        return response.status(400).json({ error: "Request body must contain valid JSON." });
    }
    if (error.type === "entity.too.large") {
        return response.status(413).json({ error: "Request body is too large." });
    }
    if (error.name === "ValidationError") {
        const messages = Object.values(error.errors || {}).map((item) => item.message);
        return response.status(400).json({
            error: messages.length ? messages.join(" ") : "Request validation failed."
        });
    }
    if (error.name === "CastError") {
        return response.status(400).json({ error: "A request field has an invalid value." });
    }
    if (error.code === 11000) {
        return response.status(409).json({ error: "A record with these details already exists." });
    }

    const status = error.statusCode || error.status;
    if (Number.isInteger(status) && status >= 400 && status < 500) {
        return response.status(status).json({ error: error.message || "The request is invalid." });
    }

    console.error("API request failed.", error.message || error.name || "Unknown error");
    response.status(500).json({ error: "The server could not complete the request." });
}

module.exports = apiErrorHandler;
