# inventory-cli

A small command-line tool that reads product data from a JSON file, groups products by category, and prints item counts and total prices.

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

Filter products by minimum price:

```bash
npm start -- --min 5
```

The tool reads `products.json` from the project root, so run it from the project root.

For development, `npm run dev` re-runs the program whenever you save a file.

To check the types, run:

```bash
npm run typecheck
```

## Example

Input (`products.json`):

```json
[
  { "name": "Apple", "category": "fruit", "price": 3 },
  { "name": "Milk", "category": "dairy", "price": 5 }
]
```

Output with the full sample file in this repo:

```text
dairy: 3 items, total 21
fruit: 3 items, total 14
household: 2 items, total 8
bakery: 2 items, total 7
Total: 10 items, 50
```

Output with `--min 5`:

```text
dairy: 2 items, total 17
fruit: 1 item, total 9
household: 1 item, total 6
Total: 4 items, 32
```

## Data format

`products.json` must contain an array of products:

| Field | Type | Description |
| --- | --- | --- |
| `name` | string | Product name |
| `category` | string | Category used for grouping |
| `price` | number | Unit price |

Each product is validated at runtime before it is processed.

## Project structure

```text
inventory-cli/
├── src/index.ts      # the program
├── products.json     # sample data
├── tsconfig.json     # strict TypeScript settings
└── package.json
```

## How it works

1. Read and parse `products.json`.
2. Validate the parsed data using `isProduct` and `parseProducts`.
3. Filter products by minimum price.
4. Group products by category using a generic `groupBy<T>` function.
5. Calculate item counts and category totals using `reduce`.
6. Sort categories by total price, highest first.
7. Print the category summaries and grand total.

## Error handling

The program provides clear error messages for:

- Missing `products.json` file.
- Invalid JSON syntax.
- Invalid product data.
- Missing or invalid `--min` values.
- Unknown command-line options.
