const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const createAssistantRouter = require("../routes/assistant");

async function startAssistantServer({ apiKey, fetchImpl }) {
    const app = express();
    app.use(express.json());
    app.use("/api/assistant", createAssistantRouter({
        productsCollection: {
            find: () => ({
                sort() { return this; },
                limit() { return this; },
                toArray: async () => [{ name: "ყავა", price: 5 }]
            })
        },
        productCategories: ["hot-drinks"],
        apiKey,
        fetchImpl
    }));
    const server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    return {
        server,
        url: `http://127.0.0.1:${server.address().port}/api/assistant`
    };
}

test("validates assistant input before making an upstream request", async (t) => {
    let upstreamCalled = false;
    const { server, url } = await startAssistantServer({
        apiKey: "test-secret",
        fetchImpl: async () => {
            upstreamCalled = true;
            throw new Error("Should not be called.");
        }
    });
    t.after(() => server.close());

    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: "  " })
    });
    const result = await response.json();

    assert.equal(response.status, 400);
    assert.match(result.error, /question/i);
    assert.equal(upstreamCalled, false);
});

test("sends the Gemini key only from the server and returns the answer", async (t) => {
    const apiKey = "test-gemini-secret";
    let upstreamRequest;
    const { server, url } = await startAssistantServer({
        apiKey,
        fetchImpl: async (target, options) => {
            upstreamRequest = { target, options };
            return {
                ok: true,
                json: async () => ({
                    candidates: [{ content: { parts: [{ text: "გამარჯობა!" }] } }]
                })
            };
        }
    });
    t.after(() => server.close());

    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: "რა მენიუ გაქვთ?" })
    });
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(result, { answer: "გამარჯობა!" });
    assert.equal(upstreamRequest.target.includes("?key="), false);
    assert.equal(upstreamRequest.options.headers["x-goog-api-key"], apiKey);
    assert.equal(JSON.stringify(result).includes(apiKey), false);
});

test("reports missing server-side Gemini configuration without calling upstream", async (t) => {
    let upstreamCalled = false;
    const { server, url } = await startAssistantServer({
        apiKey: "",
        fetchImpl: async () => {
            upstreamCalled = true;
        }
    });
    t.after(() => server.close());

    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: "რა ღირს ყავა?" })
    });
    const result = await response.json();

    assert.equal(response.status, 503);
    assert.match(result.error, /not configured/);
    assert.equal(upstreamCalled, false);
});

test("reports rejected Gemini credentials without exposing the key", async (t) => {
    const apiKey = "test-gemini-secret";
    const { server, url } = await startAssistantServer({
        apiKey,
        fetchImpl: async () => ({ ok: false, status: 403 })
    });
    t.after(() => server.close());

    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: "რა ღირს ყავა?" })
    });
    const result = await response.json();

    assert.equal(response.status, 502);
    assert.match(result.error, /API key/);
    assert.equal(JSON.stringify(result).includes(apiKey), false);
});
