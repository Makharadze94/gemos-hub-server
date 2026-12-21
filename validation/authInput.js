const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readRegistrationInput(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Registration data must be an object." };
    }
    if (Object.keys(body).some((field) => !["name", "email", "password"].includes(field))) {
        return { error: "Registration data contains an unknown field." };
    }

    const { name, email, password } = body;
    const normalizedName = typeof name === "string" ? name.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedName || normalizedName.length > 80 ||
        !emailPattern.test(normalizedEmail) || normalizedEmail.length > 254 ||
        typeof password !== "string" || password.length < 8 || password.length > 128) {
        return { error: "Enter a valid name and email, and a password of 8 to 128 characters." };
    }

    return { value: { name: normalizedName, email: normalizedEmail, password } };
}

function readLoginInput(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Login data must be an object." };
    }
    if (Object.keys(body).some((field) => !["email", "password"].includes(field))) {
        return { error: "Login data contains an unknown field." };
    }

    const { email, password } = body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!emailPattern.test(normalizedEmail) || normalizedEmail.length > 254 ||
        typeof password !== "string" || !password || password.length > 128) {
        return { error: "Enter a valid email and password." };
    }

    return { value: { email: normalizedEmail, password } };
}

module.exports = { readRegistrationInput, readLoginInput };
