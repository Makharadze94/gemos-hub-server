const test = require("node:test");
const assert = require("node:assert/strict");
const readProductInput = require("../validation/productInput");
const { readLoginInput, readRegistrationInput } = require("../validation/authInput");

test("validates product input and trims its name", () => {
    assert.deepEqual(
        readProductInput({ name: "  Soup  ", price: 4.5, category: "sides", inStock: true }),
        { product: { name: "Soup", price: 4.5, category: "sides", inStock: true } }
    );
});

test("rejects unknown, empty, and invalid product input", () => {
    assert.match(readProductInput({ name: "  ", price: 2, category: "sides" }).error, /Name/);
    assert.match(readProductInput({ name: "Soup", price: -1, category: "sides" }).error, /Price/);
    assert.match(readProductInput({ name: "Soup", price: 2, category: "other" }).error, /category/i);
    assert.match(readProductInput({ name: "Soup", price: 2, category: "sides", owner: "user" }).error, /Unknown/);
    assert.match(readProductInput({}, true).error, /at least one/);
});

test("validates and normalizes registration and login input", () => {
    assert.deepEqual(
        readRegistrationInput({ name: "  Alex ", email: " ALEX@EXAMPLE.COM ", password: "password123" }),
        { value: { name: "Alex", email: "alex@example.com", password: "password123" } }
    );
    assert.deepEqual(
        readLoginInput({ email: " USER@example.com ", password: "password123" }),
        { value: { email: "user@example.com", password: "password123" } }
    );
    assert.match(readRegistrationInput({ name: "", email: "bad", password: "short" }).error, /valid name/);
    assert.match(readLoginInput({ email: "bad", password: "" }).error, /valid email/);
    assert.match(readLoginInput({ email: "user@example.com", password: "password123", role: "admin" }).error, /unknown field/);
});
