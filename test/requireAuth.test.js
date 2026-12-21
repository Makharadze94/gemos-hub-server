const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const requireAuth = require("../middleware/requireAuth");

const secret = "test-secret-with-more-than-thirty-two-characters";
process.env.JWT_SECRET = secret;

function createResponse() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        }
    };
}

test("rejects requests without a bearer token", () => {
    const response = createResponse();
    let nextCalled = false;

    requireAuth({ get: () => undefined }, response, () => {
        nextCalled = true;
    });

    assert.equal(response.statusCode, 401);
    assert.equal(nextCalled, false);
});

test("accepts a valid bearer token and attaches its subject", () => {
    const userId = "507f1f77bcf86cd799439011";
    const token = jwt.sign({}, secret, { subject: userId, expiresIn: "1h" });
    const request = { get: () => `Bearer ${token}` };
    const response = createResponse();
    let nextCalled = false;

    requireAuth(request, response, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(request.userId, userId);
});

test("rejects expired bearer tokens", () => {
    const token = jwt.sign({}, secret, { subject: "user-1", expiresIn: -1 });
    const response = createResponse();

    requireAuth({ get: () => `Bearer ${token}` }, response, () => {
        assert.fail("Expired token must not pass authentication.");
    });

    assert.equal(response.statusCode, 401);
});
