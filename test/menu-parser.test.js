const test = require("node:test");
const assert = require("node:assert/strict");
const { readMenuFromHtml } = require("../menu-parser");

test("imports menu products with category, group, name, and price", () => {
    const products = readMenuFromHtml();
    const shawarma = products.filter((product) => product.category === "shawarma");

    assert.equal(shawarma.length, 12);
    assert.deepEqual(
        {
            group: shawarma[0].group,
            name: shawarma[0].name,
            price: shawarma[0].price,
            sortOrder: shawarma[0].sortOrder
        },
        {
            group: "სამარხვო შაურმები",
            name: "შაურმა მინი (სამარხვო)",
            price: 10,
            sortOrder: 0
        }
    );
    assert.ok(products.every((product) => product.name && Number.isSafeInteger(product.price)));
});
