const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const source = path.join(root, "CLIENT-SIDE", "public");
const output = path.join(root, "vercel-dist");
const publicFile = (name) => (
    name.endsWith(".html") ||
    ["style.css", "script.js"].includes(name) ||
    /\.(png|jpe?g|svg|webp)$/i.test(name)
);

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const name of fs.readdirSync(source).filter(publicFile)) {
    fs.copyFileSync(path.join(source, name), path.join(output, name));
}

const assets = path.join(source, "assets");
if (fs.existsSync(assets)) {
    fs.cpSync(assets, path.join(output, "assets"), { recursive: true });
}

console.log("Public Vercel site built in vercel-dist.");
