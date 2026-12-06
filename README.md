# inventory-cli

A small command-line tool that reads product data from a JSON file, groups the products by category, and prints item counts and total prices. Products can be filtered by a minimum price.

Built with TypeScript and Node.js.

## Requirements

- Node.js (current LTS)

## Install

```bash
npm install
```

## Usage

Run the program with the default minimum price of `0`:

```bash
npm start
```

Only include products with a price greater than or equal to a given value:

```bash
npm start -- --min 5
```

The first `--` tells npm to pass the rest of the arguments to the program. `--min` accepts any number that is not negative (decimals are fine).

The tool reads `products.json` from the project root, so run it from the project root.

If no product matches the filter, it prints `No products with price >= <min>`.

### Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Runs the program once |
| `npm run dev` | Re-runs the program every time you save a file |
| `npm run typecheck` | Checks the types without running the program |

## Data format

`products.json` must contain an array of products:

```json
[
  { "name": "Apple", "category": "fruit", "price": 3 },
  { "name": "Milk", "category": "dairy", "price": 5 }
]
```

| Field | Type | Description |
| --- | --- | --- |
| `name` | string | Product name |
| `category` | string | Category used for grouping |
| `price` | number | Unit price |

Each product is validated at runtime before it is processed.

## Example

With the sample `products.json` in this repo (10 products in 4 categories):

```bash
npm start
```

```text
dairy: 3 items, total 21
fruit: 3 items, total 14
household: 2 items, total 8
bakery: 2 items, total 7
Total: 10 items, 50
```

With a minimum price of 5:

```bash
npm start -- --min 5
```

```text
dairy: 2 items, total 17
fruit: 1 item, total 9
household: 1 item, total 6
Total: 4 items, 32
```

Categories are sorted by total price, highest first. When two totals are equal, the categories are sorted alphabetically.

## Error handling

Errors are printed to stderr and the program exits with code `1`. A successful run exits with code `0`.

| Situation | Message |
| --- | --- |
| `products.json` is missing | `Error: could not find products.json` |
| The file is not valid JSON | `Error: products.json is not valid JSON` |
| The data is not an array | `Error: products.json: expected an array of products` |
| A product has a missing or wrong field | `Error: products.json: item at index 0 is not a valid product` |
| `--min` has no value | `Error: --min needs a value` |
| `--min` is not a number | `Error: --min needs a number, got "abc"` |
| `--min` is negative | `Error: --min must not be negative` |
| Unknown option | `Error: unknown option "--foo"` |

## Project structure

```text
inventory-cli/
├── src/index.ts      # the program
├── products.json     # sample data
├── README.md
├── tsconfig.json     # strict TypeScript settings
└── package.json
```

## How it works

1. Parse the command-line options (`parseArgs`).
2. Read `products.json` and parse it as JSON (`loadProducts`).
3. Validate the parsed data with a type predicate (`isProduct`, `parseProducts`), instead of trusting a type assertion.
4. Filter the products by minimum price (`filterByMinPrice`).
5. Group the products by category with a generic `groupBy<T>` function.
6. Calculate item counts and category totals with `reduce` (`summarizeByCategory`).
7. Sort the categories and print the summary lines and the grand total (`printSummary`).

Every function throws on invalid input. Only `main()` catches the errors, prints the message and sets the exit code.