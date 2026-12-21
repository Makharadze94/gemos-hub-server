const express = require("express");
const { rateLimit } = require("express-rate-limit");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const requireAuth = require("../middleware/requireAuth");
const { readLoginInput, readRegistrationInput } = require("../validation/authInput");

const router = express.Router();
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many authentication attempts. Please try again later." }
});

function publicUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email
    };
}

function issueToken(user) {
    return jwt.sign({}, process.env.JWT_SECRET, {
        subject: user._id.toString(),
        expiresIn: "12h"
    });
}

router.post("/register", authLimiter, async (request, response, next) => {
    const input = readRegistrationInput(request.body);
    if (input.error) return response.status(400).json({ error: input.error });

    try {
        const user = await User.create(input.value);
        response.status(201).json({ token: issueToken(user), user: publicUser(user) });
    } catch (error) {
        if (error.code === 11000) {
            return response.status(409).json({ error: "An account with this email already exists." });
        }
        next(error);
    }
});

router.post("/login", authLimiter, async (request, response, next) => {
    const input = readLoginInput(request.body);
    if (input.error) return response.status(400).json({ error: input.error });

    try {
        const user = await User.findOne({ email: input.value.email }).select("+password");
        if (!user || !(await user.verifyPassword(input.value.password))) {
            return response.status(401).json({ error: "Email or password is incorrect." });
        }
        response.json({ token: issueToken(user), user: publicUser(user) });
    } catch (error) {
        next(error);
    }
});

router.get("/me", requireAuth, async (request, response, next) => {
    try {
        const user = await User.findById(request.userId);
        if (!user) return response.status(401).json({ error: "The account for this token no longer exists." });
        response.json({ user: publicUser(user) });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
