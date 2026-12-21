const Product = require("../models/Product");

const categories = Product.schema.path("category").enumValues;
const allowedFields = new Set(["name", "price", "category", "inStock"]);

function readProductInput(body, partial = false) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Product data must be an object." };
    }

    const unknownField = Object.keys(body).find((field) => !allowedFields.has(field));
    if (unknownField) return { error: `Unknown product field: ${unknownField}.` };

    const product = {};
    if (Object.prototype.hasOwnProperty.call(body, "name")) {
        if (typeof body.name !== "string" || !body.name.trim() || body.name.trim().length > 120) {
            return { error: "Name must be between 1 and 120 characters." };
        }
        product.name = body.name.trim();
    }
    if (Object.prototype.hasOwnProperty.call(body, "price")) {
        if (typeof body.price !== "number" || !Number.isFinite(body.price) || body.price < 0) {
            return { error: "Price must be a non-negative number." };
        }
        product.price = body.price;
    }
    if (Object.prototype.hasOwnProperty.call(body, "category")) {
        if (typeof body.category !== "string" || !categories.includes(body.category)) {
            return { error: "Choose a valid product category." };
        }
        product.category = body.category;
    }
    if (Object.prototype.hasOwnProperty.call(body, "inStock")) {
        if (typeof body.inStock !== "boolean") {
            return { error: "inStock must be true or false." };
        }
        product.inStock = body.inStock;
    }

    if (!partial && (!product.name || product.price === undefined || !product.category)) {
        return { error: "Name, price, and category are required." };
    }
    if (partial && Object.keys(product).length === 0) {
        return { error: "Provide at least one product field to update." };
    }

    return { product };
}

module.exports = readProductInput;
