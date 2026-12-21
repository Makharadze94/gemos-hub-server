const test = require("node:test");
const assert = require("node:assert/strict");
const apiErrorHandler = require("../api-error-handler");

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

test("returns a JSON 400 for malformed JSON requests", () => {
    const response = createResponse();
    apiErrorHandler({ type: "entity.parse.failed" }, {}, response, assert.fail);

    assert.equal(response.statusCode, 400);
    assert.equal(typeof response.body.error, "string");
});

test("returns a JSON 413 when the request body exceeds its limit", () => {
    const response = createResponse();
    apiErrorHandler({ type: "entity.too.large" }, {}, response, assert.fail);

    assert.equal(response.statusCode, 413);
    assert.equal(typeof response.body.error, "string");
});

test("returns a JSON 409 for duplicate records", () => {
    const response = createResponse();
    apiErrorHandler({ code: 11000 }, {}, response, assert.fail);

    assert.equal(response.statusCode, 409);
    assert.equal(typeof response.body.error, "string");
});
