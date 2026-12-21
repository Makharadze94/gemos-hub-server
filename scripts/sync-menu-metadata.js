const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const Product = require("../models/Product");

const syncMenuMetadata = async () => {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
        throw new Error("MONGODB_URI is required in server/.env.");
    }

    await mongoose.connect(mongoUri, { dbName: process.env.MONGODB_DB || "gemos_hub" });
    const menuItems = await mongoose.connection.collection("menu")
        .find({})
        .sort({ category: 1, sortOrder: 1 })
        .toArray();
    const productItems = await Product.find({}, { name: 1, price: 1 }).lean();
    const productsByKey = new Map(
        productItems.map((product) => [`${product.name}\u0000${product.price}`, product])
    );
    if (productsByKey.size !== productItems.length) {
        throw new Error("Products contain duplicate name/price pairs; refusing an ambiguous category migration.");
    }

    const operations = menuItems.map((item) => {
        const product = productsByKey.get(`${item.name}\u0000${item.price}`);
        if (!product) {
            throw new Error(`Could not match an existing product in category ${item.category}.`);
        }
        if (!Product.schema.path("category").enumValues.includes(item.category)) {
            throw new Error(`Unsupported menu category: ${item.category}.`);
        }

        return {
            updateOne: {
                filter: { _id: product._id },
                update: {
                    $set: {
                        category: item.category,
                        group: item.group || "ახალი პროდუქტები",
                        sortOrder: item.sortOrder,
                        description: item.description || ""
                    }
                }
            }
        };
    });

    if (operations.length === 0) {
        throw new Error("The menu collection is empty; no product metadata was updated.");
    }

    await Product.bulkWrite(operations);
    console.log(`Updated category and display order for ${operations.length} products.`);
};

syncMenuMetadata()
    .catch((error) => {
        console.error(`Menu metadata migration failed: ${error.message}`);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
