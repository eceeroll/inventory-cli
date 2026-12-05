# inventory-cli
 
A small command-line tool that reads a product list from a JSON file, groups the products by category, and prints the item count and total price of each category.
 
Built with TypeScript and Node.js as part of my 26-week software engineering roadmap.
 
## Requirements
 
- Node.js (current LTS)
 
## Install
 
```bash
npm install
```
 
## Usage
 
```bash
npm start
```
 
The tool reads `products.json` from the project root, so run it from the project root.
 
For development, `npm run dev` re-runs the program every time you save a file.
To check the types, run `npm run typecheck`.
 
## Example
 
Input (`products.json`):
 
```json
[
  { "name": "Apple", "category": "fruit", "price": 3 },
  { "name": "Milk", "category": "dairy", "price": 5 }
]
```
 
Output with the full sample file in this repo:
 
```
fruit: 3 items, total 14
dairy: 3 items, total 21
bakery: 2 items, total 7
household: 2 items, total 8
Total: 10 items, 50
```
 
## Data format
 
`products.json` is an array of products:
 
| Field | Type | Description |
| --- | --- | --- |
| `name` | string | Product name |
| `category` | string | Category used for grouping |
| `price` | number | Unit price |
 
## Project structure
 
```
inventory-cli/
├── src/index.ts      # the program
├── products.json     # sample data
├── tsconfig.json     # strict TypeScript settings
└── package.json
```
 
## How it works
 
1. Read and parse `products.json`.
2. Group the products by category with a generic `groupBy<T>` function.
3. Turn each group into `{ count, total }` with `reduce`.
4. Print one line per category and a grand total.
 
## Notes
 
`JSON.parse` returns `any`, so the compiler cannot check the shape of the data. The program casts the result to `Product[]`, which is a promise to the compiler, not a check. Runtime validation is on the to-do list.
 
## Planned
 
- [ ] Minimum price filter from the command line (for example `--min 5`)
- [ ] Output sorted by price, highest first
- [ ] Clear error messages for a missing file or broken JSON
- [ ] Runtime validation of the JSON data