const mongoose = require("mongoose");

const categories = [
    "shawarma",
    "sides",
    "sauces",
    "hot-drinks",
    "cold-drinks",
    "pizza",
    "desserts",
    "noodles",
    "burgers",
    "sushi",
    "burritos"
];

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 120
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        category: {
            type: String,
            required: true,
            enum: categories
        },
        group: {
            type: String,
            trim: true,
            default: "ახალი პროდუქტები"
        },
        sortOrder: {
            type: Number,
            required: true,
            default: 0
        },
        description: {
            type: String,
            trim: true,
            default: ""
        },
        inStock: {
            type: Boolean,
            required: true,
            default: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);
