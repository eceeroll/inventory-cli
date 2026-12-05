// Inventory CLI, part 1 (Saturday)
// Goal: read products.json, group the products by category,
// and print the item count and the total price of each category.
// Run: npm run dev (from the project root, so "products.json" resolves)
// Type check: npm run typecheck
// Rules: no `any` (see the one exception in Step 3). 

import { readFileSync } from "node:fs";

// ---------- Step 1: Types ----------
// Product:         name (string), category (string), price (number)
// CategorySummary: count (number), total (number)

interface Product {
    name: string,
    category: string,
    price: number
}

interface CategorySummary {
    count: number,
    total: number
}

// ---------- Step 2: groupBy<T> ----------
// Write groupBy<T>(items, keyFn) again from memory.
// Return type: Record<string, T[]>

function groupBy<T>(items: T[], keyFn: (item: T) => string): Record<string, T[]> {
    const result: Record<string, T[]> = {};

    for (const item of items) {
        const key = keyFn(item);
        if (!result[key]) result[key] = [];
        result[key].push(item);
    }

    return result;
}

// ---------- Step 3: Read the file ----------
// import { readFileSync } from "node:fs";   // imports go at the top of the file
// const text = readFileSync("products.json", "utf-8");
// JSON.parse returns `any`, so the compiler cannot check the shape of the data.
// For now, use one cast in one place:
//   const products = JSON.parse(text) as Product[];

// In a comment, answer: why is this cast a promise to the compiler and not a check?

// Because this is a type assertion, not a runtime validation
// it tells Typescript treat the data as Product[], but it does not check 
// if the real data matches with Product interface.

// (Sunday bonus: validate the data for real.)

const text = readFileSync("products.json", "utf-8");
const allProducts = JSON.parse(text) as Product[];

// ---------- Step 4: Summarize by category ----------
// summarizeByCategory(products: Product[]): Record<string, CategorySummary>
// Use groupBy, then turn each group into { count, total }. Use reduce() for the total.

function summarizeByCategory(products: Product[]): Record<string, CategorySummary> {
    const categorizedGroup: Record<string, Product[]> =
        groupBy(products, (product) => product.category);

    const categorizedSummary: Record<string, CategorySummary> = {};

    for (const [category, group] of Object.entries(categorizedGroup)) {
        categorizedSummary[category] = {
            count: group.length,
            total: group.reduce((total, product) => (total + product.price), 0)
        }
    }

    return categorizedSummary;
}

// ---------- Step 5: Print ----------
// One line per category, in this format:
//   fruit: 3 items, total 14
// After the categories, print one grand total line:
//   Total: 10 items, 50

function printSummary(summary: Record<string, CategorySummary>): void {
    for (const [category, { count, total }] of Object.entries(summary)) {
        console.log(`${category}: ${count} items, total ${total}`)
    }

    const grandTotal = Object.values(summary).reduce(
        (acc, item) => ({
            count: acc.count + item.count,
            total: acc.total + item.total
        }),
        {
            count: 0,
            total: 0
        }
    );

    console.log(`Total: ${grandTotal.count} items, ${grandTotal.total}`);
}

// ---------- Step 6: main() ----------
// Put the steps above into a main(): 
// void function and call it at the bottom of the file.
// Expected output with the sample data:
//   fruit: 3 items, total 14
//   dairy: 3 items, total 21
//   bakery: 2 items, total 7
//   household: 2 items, total 8
//   Total: 10 items, 50


function main(): void {
    const summary = summarizeByCategory(allProducts);
    printSummary(summary);
}

main();

// ---------- Sunday preview (do not start today) ----------
// - Minimum price filter from the command line (process.argv), for example: --min 5
// - Output sorted by price, highest first
// - Clear error messages for a missing file or broken JSON
// - README.md