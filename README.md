# Stable Wealth Etsy Profit Calculator

First StableWealth.net calculator/tool page.

Brand direction:

```text
Stable Wealth — No hype. Just the numbers.
```

## What this is

A static one-page website for Etsy sellers. It estimates:

- total revenue
- total product/order costs
- Etsy fees and ad/offsite-ad costs
- estimated net profit
- profit margin
- break-even price
- price needed for the selected target margin
- rule-based Pricing Assistant guidance
- Offsite Ads scenarios at 0%, 12%, and 15%

The calculator is deliberately conservative: it is an educational estimate, not financial, tax, accounting, legal, or business advice.

## Files

- `index.html` — page structure, calculator UI, trust/disclaimer/methodology content
- `styles.css` — responsive Stable Wealth visual styling
- `script.js` — calculator formulas, Pricing Assistant logic, Offsite Ads scenario table

## How to open it locally

In WSL/Linux:

```bash
cd /home/rick/Hermes/etsy-profit-calculator
python3 -m http.server 8091
```

Then open:

```text
http://localhost:8091
```

Or open the Windows/OneDrive mirror folder:

```text
C:\Users\rick\OneDrive\Documents\Hermes\etsy-profit-calculator
```

and double-click `index.html`.

## Current launch positioning

Recommended future URL:

```text
https://stablewealth.net/seller-tools/etsy-profit-calculator
```

Main promise:

```text
Estimate Etsy profit after marketplace fees, shipping, ads, and costs. No hype. Just the numbers.
```

## Monetization step

First paid product:

```text
Etsy Profit Tracker Spreadsheet — $9.99
```

The frontend currently has a placeholder button. Replace it with the selected Gumroad, Payhip, Lemon Squeezy, or other checkout link after the product/delivery/refund flow is ready.

## Trust requirements before public paid launch

- Keep the Etsy independence disclaimer visible.
- Keep the official Etsy fee page link visible.
- Update the `Last reviewed` date whenever fee assumptions are checked.
- Do not use Etsy logos, official-looking design, or "official Etsy" wording.
- Add real privacy, terms, disclaimer, refund/support, and contact pages before taking payments.
- Prefer client-side calculations; do not store calculator inputs unless users explicitly opt in.

## Verification commands

```bash
cd /home/rick/Hermes/etsy-profit-calculator
node --check script.js
python3 -m http.server 8091
```

Then test in a browser:

- default calculator values render a positive profit;
- Offsite Ads preset buttons change the ad rate;
- scenario table shows 0%, 12%, and 15%;
- methodology, assumptions, privacy note, and Etsy disclaimer are visible.

## Related strategy document

```text
/home/rick/Hermes/stablewealth-net-strategy-and-calculator-roadmap.md
```
