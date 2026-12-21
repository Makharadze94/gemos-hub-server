const jwt = require("jsonwebtoken");

function requireAuth(request, response, next) {
    const authorization = request.get("authorization") || "";
    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
        return response.status(401).json({ error: "Authentication is required." });
    }

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (_error) {
        return response.status(401).json({ error: "The authentication token is invalid or expired." });
    }

    if (!payload.sub) {
        return response.status(401).json({ error: "The authentication token is invalid." });
    }
    request.userId = payload.sub;
    next();
}

module.exports = requireAuth;
