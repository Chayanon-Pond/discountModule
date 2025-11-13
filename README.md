# Discount Module

A comprehensive discount calculation module for e-commerce applications with support for multiple campaign types and intelligent stacking rules.

## Quick Summary

- **Pure JavaScript ES6+** — No external dependencies required
- **5 Campaign Types** — Fixed amount, Percentage, Category-based, Points, and Special seasonal campaigns
- **Smart Campaign Stacking** — Automatically applies discounts in the correct order (Coupon → On Top → Seasonal)
- **Comprehensive Validation** — Resilient to unexpected inputs with detailed error messages
- **100% Test Coverage** — 30 unit tests covering all scenarios

## Demo

Run the interactive demo to see all campaign types in action:

```powershell
npm run demo
```

### Supported Campaign Types

1. **Fixed Amount Discount** — Deduct a fixed amount (e.g., 50 THB off)
2. **Percentage Discount** — Apply percentage to entire cart (e.g., 10% off)
3. **Category-based Discount** — Percentage off specific item categories (e.g., 15% off Clothing)
4. **Points Discount** — Redeem customer points with configurable max percentage cap
5. **Special Seasonal Campaigns** — Tiered discounts (e.g., 40 THB off per 300 THB spent)

### Campaign Stacking Rules

- **One campaign per category** — Only the first valid campaign from each category is applied
- **Automatic ordering** — Campaigns are applied in priority: Coupon → On Top → Seasonal
- **Accurate calculations** — All prices are properly rounded using `Math.round()`

## Prerequisites

- Node.js >= 18
- npm (or yarn/pnpm)

## Installation

```powershell
# Clone the repository
git clone <your-repo-url>
cd discount-module

# Install dependencies
npm install
```

## Architecture Overview

- **Single Static Class** — `DiscountModule` with static methods (no instantiation needed)
- **Validation First** — All inputs validated before processing
- **Modular Design** — Separate methods for each campaign type
- **Immutable Calculations** — Original data never modified
- **Comprehensive Breakdown** — Step-by-step discount application tracked

## Important Implementation Details

1. **Campaign Selection** — First valid campaign per category is selected (not best discount)
2. **Category Discount** — Applied to original category total, not current price
3. **Points Discount** — Checks if `customerPoints === 0`, not `pointsRequired`
4. **Rounding** — All final prices rounded using `Math.round()`
5. **Order Matters** — Campaigns applied in sequence: Coupon → On Top → Seasonal

## Troubleshooting

**Tests failing after modifying code:**

- Ensure parameter names match: `discountPercentage` (not `percentage`), `itemCategory` (not `targetCategory`)
- Check that all prices are rounded with `Math.round()`
- Verify campaign selection logic (first-wins, not best-discount)

**Demo showing errors:**

- Update example JSON files to use correct parameter names
- Ensure all required parameters are present for each campaign type

**Invalid calculation results:**

- Category discounts apply to original category total
- Multiple campaigns stack in order (each applies to result of previous)
- Points discount capped at `maxDiscountPercent` of initial total

## Development Dependencies

- `eslint` — JavaScript linting
- `@eslint/js` — ESLint configuration
- `globals` — Global variables for ESLint
- `nodemon` — Auto-reload for development

## License

ISC

## Author

Chayanon

---

**For more examples and detailed usage, run `npm run demo` or check the test file `discountModule.test.js`.**
