// Inventory CLI - Part 1 
// Goal: read products.json, group the products by category,
// and print the item count and the total price of each category.
// Run: npm run dev (from the project root, so "products.json" resolves)
// Type check: npm run typecheck
// Rules: no `any`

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

// (Sunday bonus: validate the data for real.) -> SOLVED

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
    const sortedSummary = sortCategoryLinesByTotal(summary);

    for (const [category, { count, total }] of sortedSummary) {
        console.log(`${category}: ${count} ${count > 1 ? "items" : "item"}, total ${total}`)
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

    console.log(`Total: ${grandTotal.count} ${grandTotal.count > 1 ? "items" : "item"}, ${grandTotal.total}`);
}


// ---------- Part 2 (Sunday) ----------
// Goal: add a --min filter, sorted output and clear error messages.
// Run: npm start -- --min 5  (the first -- sends the rest to your program, not to npm)
// Quick run without npm: npx tsx src/index.ts --min 5
// Type check: npm run typecheck
// Rules: no `any`.

// ---------- Step 1: parseArgs ----------
// parseArgs(argv: string[]): { min: number }
// process.argv looks like [nodePath, scriptPath, ...yourArgs], 
// so call it with process.argv.slice(2).
// Use a for loop with an index: when you see "--min", the NEXT element is its value.
// Rules:
//   - no arguments            -> { min: 0 }
//   - --min 5                 -> { min: 5 }
//   - --min                   -> throw an Error: needs a value
//   - --min abc               -> throw an Error: needs a number, got "abc"
//   - --min -5                -> throw an Error: must not be negative
//   - --foo                   -> throw an Error: unknown option "--foo"
// In a comment: why do we throw here instead of calling console.log and continuing?
// because throw breaks the loop, and if there is an error we don't want to continue

function parseArgs(argv: string[]): { min: number } {
    let min = 0;

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];

        if (arg === "--min") {
            const value = argv[i + 1];
            const parsedValue = Number(value);

            if (value === undefined) throw new Error("--min needs a value");
            if (Number.isNaN(parsedValue)) throw new Error(`--min needs a number, got "${value}"`);
            if (parsedValue < 0) throw new Error("--min must not be negative");

            min = parsedValue;
            i++;
        } else {
            throw new Error(`unknown option "${arg}"`);
        }
    }
    return { min };
}

// ---------- Step 2: filterByMinPrice ----------
// filterByMinPrice(products: Product[], min: number): Product[]
// Keep products whose price is greater than or equal to min.

function filterByMinPrice(products: Product[], min: number): Product[] {
    return products.filter((product) => product.price >= min);
}

// ---------- Step 3: sorted output ----------
// Print the category lines sorted by total, highest first.
// Hint: Object.entries(summary) gives an array of [category, { count, total }],
// so you can sort it. 
// In a comment: what does your comparator return when a is bigger than b?
// Bonus: on equal totals, sort by category name with localeCompare.
// Reminder: sort() changes the array it is called on (Object.entries makes a new one, so this is safe).

function sortCategoryLinesByTotal(summary: Record<string, CategorySummary>): [string, CategorySummary][] {
    return Object.entries(summary).sort((a, b) => {
        return b[1].total - a[1].total || a[0].localeCompare(b[0])
    })
}

// ---------- Step 4: loadProducts with error handling ----------
// loadProducts(path: string): Product[]
// Move readFileSync and JSON.parse out of the top of the file into this function.
// Wrap them in try/catch. The catch variable is `unknown`, so narrow it before you use it:
//   - JSON.parse failure      -> error instanceof SyntaxError
//   - file not found          -> error instanceof Error && "code" in error && error.code === "ENOENT"
// Throw a new Error with a clear message, for example:
//   Error: could not find products.json
//   Error: products.json is not valid JSON
// Any other error: rethrow it unchanged (throw error).

function loadProducts(path: string): Product[] {
    try {
        const text = readFileSync(path, "utf-8");
        return parseProducts(JSON.parse(text));
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new Error(`${path} is not valid JSON`);
        }
        if (
            error instanceof Error &&
            "code" in error &&
            error.code === "ENOENT"
        ) {
            throw new Error(`could not find ${path}`);
        }
        throw error;
    }
}


// ---------- Step 5: main ----------
// main() calls parseArgs, loadProducts, filterByMinPrice, summarizeByCategory and printSummary.
// Wrap everything in try/catch. In the catch block:
//   - print the message with console.error (not console.log)
//   - set process.exitCode = 1
// If no products are left after the filter, print: No products with price >= <min>
// and do not print the summary lines.
// Check the exit code after each run: echo $?   (0 = ok, 1 = error)

// ---------- Expected output ----------
// npm start
//   dairy: 3 items, total 21
//   fruit: 3 items, total 14
//   household: 2 items, total 8
//   bakery: 2 items, total 7
//   Total: 10 items, 50
//
// npm start -- --min 5
//   dairy: 2 items, total 17
//   fruit: 1 items, total 9
//   household: 1 items, total 6
//   Total: 4 items, 32
//
// npm start -- --min 100
//   No products with price >= 100

function main(): void {
    try {
        const { min } = parseArgs(process.argv.slice(2));
        const products = loadProducts("products.json");
        const filteredProducts = filterByMinPrice(products, min);

        if (filteredProducts.length === 0) {
            console.log(`No products with price >= ${min}`);
            return;
        }

        const summary = summarizeByCategory(filteredProducts);
        printSummary(summary);
    } catch (error) {
        if (error instanceof Error) {
            console.error(error.message);
        } else {
            console.error(error);
        }
        process.exitCode = 1;
    }
}

main();

// ---------- Error tests ----------
// npm start -- --min              -> Error: --min needs a value
// npm start -- --min abc          -> Error: --min needs a number, got "abc"
// npm start -- --min -5           -> Error: --min must not be negative
// npm start -- --foo              -> Error: unknown option "--foo"
// Rename products.json, run, rename it back   -> Error: could not find products.json
// Delete one bracket in products.json, run, fix it -> Error: products.json is not valid JSON

// ---------- Step 6: Bonus, real validation ----------
// This replaces the `as Product[]` promise from part 1 with an actual check.
// isProduct(value: unknown): value is Product
//   - value must be an object and not null
//   - "name" in value && typeof value.name === "string"   (same for category and price)
// parseProducts(data: unknown): Product[]
//   - data must be an array
//   - if item i is not a product, throw: products.json: item at index <i> is not a valid product
// Test: change one price to "3" (a string), run, then change it back.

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

function parseProducts(data: unknown): Product[] {
    if (!Array.isArray(data)) {
        throw new Error("data must be an array");
    }

    const products: Product[] = [];
    const items: unknown[] = data;

    for (let i = 0; i < items.length; i++) {
        const item = items[i];

        if (!isProduct(item)) {
            throw new Error(`products.json: item at index ${i} is not a valid product`);
        }

        products.push(item);
    }
    return products;
}
