const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const Product = require("../models/Product");

const importMenuProducts = async () => {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
        throw new Error("MONGODB_URI is required in server/.env.");
    }

    await mongoose.connect(mongoUri, { dbName: process.env.MONGODB_DB || "gemos_hub" });
    const menuItems = await mongoose.connection.collection("menu").find({}).toArray();
    if (menuItems.length === 0) {
        throw new Error("The menu collection is empty; there is nothing to import.");
    }

    const productCount = await Product.countDocuments();
    if (productCount > 0) {
        throw new Error("The products collection is not empty; refusing to import duplicate menu items.");
    }

    const products = menuItems.map((item) => {
        if (typeof item.name !== "string" || !Number.isFinite(item.price) || item.price < 0) {
            throw new Error("A menu item has an invalid name or price.");
        }
        return {
            name: item.name,
            price: item.price,
            category: item.category,
            group: item.group || "ახალი პროდუქტები",
            sortOrder: Number.isSafeInteger(item.sortOrder) ? item.sortOrder : 0,
            description: item.description || "",
            inStock: item.active !== false
        };
    });

    await Product.insertMany(products);
    console.log(`Imported ${products.length} products from the menu collection.`);
};

importMenuProducts()
    .catch((error) => {
        console.error(`Menu import failed: ${error.message}`);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
