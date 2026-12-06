// inventory-cli
// Reads products.json, groups the products by category and prints
// the item count and the total price of each category.
//
// Usage: npm start [-- --min <price>]
//   --min <price>   only include products with price >= <price>

import { readFileSync } from "node:fs";

// ---------- Types ----------

interface Product {
    name: string;
    category: string;
    price: number;
}

interface CategorySummary {
    count: number;
    total: number;
}

// ---------- Helpers ----------

function groupBy<T>(items: T[], keyFn: (item: T) => string): Record<string, T[]> {
    const result: Record<string, T[]> = {};

    for (const item of items) {
        const key = keyFn(item);
        if (!result[key]) result[key] = [];
        result[key].push(item);
    }

    return result;
}

function itemLabel(count: number): string {
    return count === 1 ? "item" : "items";
}

// ---------- Command-line arguments ----------

// Reads the options typed after the program name.
// Invalid input throws instead of printing and continuing: running with a wrong
// setting would give misleading results, and main() decides how to report the error.
function parseArgs(argv: string[]): { min: number } {
    let min = 0;

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];

        if (arg === "--min") {
            const value = argv[i + 1];

            if (value === undefined) throw new Error("--min needs a value");

            const parsed = Number(value);
            // Number("") is 0, so an empty value has to be rejected separately.
            if (value.trim() === "" || Number.isNaN(parsed)) {
                throw new Error(`--min needs a number, got "${value}"`);
            }
            if (parsed < 0) throw new Error("--min must not be negative");

            min = parsed;
            i++; // skip the value we just read
        } else {
            throw new Error(`unknown option "${arg}"`);
        }
    }

    return { min };
}

// ---------- Loading and validating the data ----------

// JSON.parse returns `any`, so the compiler cannot check the data.
// This is a real runtime check, unlike `as Product[]`, which is only a promise.
function isProduct(value: unknown): value is Product {
    return (
        typeof value === "object" &&
        value !== null &&
        "name" in value &&
        typeof value.name === "string" &&
        "category" in value &&
        typeof value.category === "string" &&
        "price" in value &&
        typeof value.price === "number"
    );
}

function parseProducts(data: unknown, source: string): Product[] {
    if (!Array.isArray(data)) {
        throw new Error(`${source}: expected an array of products`);
    }

    // Array.isArray narrows to any[]; assigning to unknown[] keeps `any` out.
    const items: unknown[] = data;
    const products: Product[] = [];

    for (let i = 0; i < items.length; i++) {
        const item = items[i];

        if (!isProduct(item)) {
            throw new Error(`${source}: item at index ${i} is not a valid product`);
        }

        products.push(item);
    }

    return products;
}

function loadProducts(path: string): Product[] {
    try {
        const text = readFileSync(path, "utf-8");
        return parseProducts(JSON.parse(text), path);
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new Error(`${path} is not valid JSON`);
        }
        if (error instanceof Error && "code" in error && error.code === "ENOENT") {
            throw new Error(`could not find ${path}`);
        }
        throw error; // anything else: pass it on unchanged
    }
}

// ---------- Filtering and summarizing ----------

function filterByMinPrice(products: Product[], min: number): Product[] {
    return products.filter((product) => product.price >= min);
}

function summarizeByCategory(products: Product[]): Record<string, CategorySummary> {
    const groups = groupBy(products, (product) => product.category);
    const summary: Record<string, CategorySummary> = {};

    for (const [category, group] of Object.entries(groups)) {
        summary[category] = {
            count: group.length,
            total: group.reduce((total, product) => total + product.price, 0),
        };
    }

    return summary;
}

// ---------- Printing ----------

// Highest total first. On equal totals, alphabetical by category name.
// A comparator returns a negative number when `a` should come first:
// if a.total is bigger, (b.total - a.total) is negative, so `a` goes first.
// `||` only reaches localeCompare when the totals are equal (the difference is 0, which is falsy).
function sortCategoryLinesByTotal(
    summary: Record<string, CategorySummary>
): [string, CategorySummary][] {
    return Object.entries(summary).sort(
        ([nameA, a], [nameB, b]) => b.total - a.total || nameA.localeCompare(nameB)
    );
}

function printSummary(summary: Record<string, CategorySummary>): void {
    for (const [category, { count, total }] of sortCategoryLinesByTotal(summary)) {
        console.log(`${category}: ${count} ${itemLabel(count)}, total ${total}`);
    }

    const grandTotal = Object.values(summary).reduce(
        (acc, item) => ({
            count: acc.count + item.count,
            total: acc.total + item.total,
        }),
        { count: 0, total: 0 }
    );

    console.log(`Total: ${grandTotal.count} ${itemLabel(grandTotal.count)}, ${grandTotal.total}`);
}

// ---------- Main ----------

// Functions below throw when something is wrong; this is the one place that catches,
// prints the message to stderr and sets a non-zero exit code (0 = ok, 1 = error).
function main(): void {
    try {
        const { min } = parseArgs(process.argv.slice(2));
        const products = loadProducts("products.json");
        const filtered = filterByMinPrice(products, min);

        if (filtered.length === 0) {
            console.log(`No products with price >= ${min}`);
            return;
        }

        printSummary(summarizeByCategory(filtered));
    } catch (error) {
        console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
        process.exitCode = 1;
    }
}

main();