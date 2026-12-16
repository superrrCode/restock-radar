# Restock Radar

A small tool that tells a shop owner what to reorder this week, how much to order, and how much cash is tied up in slow stock. It works from eight weeks of sales per product, stock on hand, the supplier's lead time and the pack size.

**Live:** https://superrrcode.github.io/restock-radar/

[![CI](https://github.com/superrrCode/restock-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/superrrCode/restock-radar/actions)

![Reorder list for the example shop](docs/restock-radar.png)

```mermaid
flowchart LR
  S[8 weeks of sales] --> D[Weekly demand] --> R[Reorder point]
  L[Lead time and pack size] --> R --> O[Order list in whole packs]
```

## The problem

Small shops with hundreds of products usually reorder by eye. Bestsellers run out while the supplier's order is still on its way, and slow products quietly take up shelf space and cash. A spreadsheet can fix this, but most owners don't have time to build one.

## What it shows

- **Weeks of stock left** for every product, with a tick marking the supplier's lead time. A bar that ends before its tick means the shelf will be empty before a new order can arrive.
- **A purchase list**: what to order now or soon, in whole packs, with the cost of each line.
- **Cash in slow stock**: products with more than 16 weeks of cover, or no sales in eight weeks, valued at cost.
- **A plain-language summary** for the owner. AI can optionally rewrite it in a friendlier tone, but every number comes from the calculations.

Two settings change the answer: how many weeks of stock to buy after delivery, and how much safety stock to keep.

## How it decides

| Step | Formula |
| --- | --- |
| Weekly demand | `0.7 × average of the last 4 weeks + 0.3 × average of the 4 before` |
| Out-of-stock products | Trailing zero-sales weeks are dropped first, because zero sales there means no stock, not no demand |
| Safety stock | `z × standard deviation of weekly sales × √(lead time in weeks)`, where z is 1.28, 1.65 or 2.05 for about 90%, 95% or 98% in stock |
| Reorder point | `weekly demand × lead time in weeks + safety stock` |
| Status | Order now at or below the reorder point; order soon within one week of it; overstocked above 16 weeks of cover; not selling with no sales in eight weeks |
| Order quantity | Top stock up to `demand × (lead time + chosen weeks) + safety stock`, rounded up to whole packs |

These are standard reorder-point methods, simplified so an owner can follow every step.

## Use your own data

Open **Use your own sales data** on the page and paste or load a CSV with one row per product:

```
sku,name,on_hand,lead_days,pack,unit_cost,w1,w2,w3,w4,w5,w6,w7,w8
MN-001,Mini teacup set,14,21,6,4.20,9,10,12,11,13,14,15,16
```

Weekly sales run oldest to newest. Rows with missing or non-numeric values are reported, not silently used. Nothing leaves the browser unless you use the optional AI rewrite.

## Run it

Open `index.html` in a browser. To run the tests:

```
npm install
npm test
```

The tests check the example shop's statuses, the demand formula, the stock-out rule, whole-pack quantities, the slow-stock total and bad-row reporting.

## Limitations

- Eight weeks of history can't capture seasons. A holiday product ramping up will be under-ordered at first.
- Lead times are taken as fixed. A supplier that is sometimes late needs more safety stock than the formula gives.
- It doesn't know about minimum order values, volume discounts or shelf space.
- The example shop and all its figures are invented.

## License

MIT
