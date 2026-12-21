const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const requireAuth = require("../middleware/requireAuth");
const readProductInput = require("../validation/productInput");

const router = express.Router();

router.use(requireAuth);

router.get("/", async (_request, response, next) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        response.json(products);
    } catch (error) {
        next(error);
    }
});

router.post("/", async (request, response, next) => {
    const input = readProductInput(request.body);
    if (input.error) return response.status(400).json({ error: input.error });

    try {
        const lastProduct = await Product.findOne({ category: input.product.category })
            .sort({ sortOrder: -1 })
            .select({ sortOrder: 1 })
            .lean();
        input.product.sortOrder = (lastProduct?.sortOrder ?? -1) + 1;
        input.product.group = "ახალი პროდუქტები";
        const product = await Product.create(input.product);
        response.status(201).json(product);
    } catch (error) {
        next(error);
    }
});

router.put("/:id", async (request, response, next) => {
    if (!mongoose.isValidObjectId(request.params.id)) {
        return response.status(400).json({ error: "Invalid product id." });
    }
    const input = readProductInput(request.body, true);
    if (input.error) return response.status(400).json({ error: input.error });

    try {
        const currentProduct = await Product.findById(request.params.id);
        if (!currentProduct) return response.status(404).json({ error: "Product not found." });
        if (input.product.category && input.product.category !== currentProduct.category) {
            const lastProduct = await Product.findOne({ category: input.product.category })
                .sort({ sortOrder: -1 })
                .select({ sortOrder: 1 })
                .lean();
            input.product.sortOrder = (lastProduct?.sortOrder ?? -1) + 1;
            input.product.group = "ახალი პროდუქტები";
        }
        const product = await Product.findByIdAndUpdate(request.params.id, input.product, {
            returnDocument: "after",
            runValidators: true
        });
        if (!product) return response.status(404).json({ error: "Product not found." });
        response.json(product);
    } catch (error) {
        next(error);
    }
});

router.delete("/:id", async (request, response, next) => {
    if (!mongoose.isValidObjectId(request.params.id)) {
        return response.status(400).json({ error: "Invalid product id." });
    }

    try {
        const product = await Product.findByIdAndDelete(request.params.id);
        if (!product) return response.status(404).json({ error: "Product not found." });
        response.status(204).end();
    } catch (error) {
        next(error);
    }
});

module.exports = router;
