---
name: startup-pro-forma
description: Interviews an early-stage founder about their business, cash, fundraise and use of funds, then builds a simple, editable 3- or 5-year Excel pro forma with "knobs" (raise amount, sales velocity, price, costs, hires) that show runway and where the company would be under different raises. Use when a founder says "build my pro forma", "financial model", "financial projections", "how much should I raise", "what's my runway", or "/startup-pro-forma".
---

# Startup Pro Forma

Help an early-stage founder (pre-revenue or early revenue) build their first simple pro forma for a fundraise. The goal is a learning exercise and a usable model — not a banker-grade forecast. Keep it simple.

The output is an Excel file where the founder can turn knobs — *if I raise $250k vs $500k, what's my runway? If sales are slower? If costs go up?* — and see the answer immediately.

## How it works

1. You interview the founder (below).
2. You write their answers to `answers.json` in the current directory.
3. You run `python3 <this skill's folder>/scripts/build_pro_forma.py answers.json`.
4. The script builds `<Company>-pro-forma.xlsx` and prints the headline results. You explain them.

Never build the spreadsheet by hand. The script guarantees every number is a live formula tied to the knobs.

If `answers.json` already exists, ask: "Update a few numbers, or start over?" To update, change just those fields and re-run.

## Interview rules

- **Ask 2–4 questions at a time**, conversationally. Never dump the whole list.
- **Offer a default with every number**, so "I don't know" never stalls them: *"Most early subscription businesses lose 2–5% of customers a month — want to start at 3%?"* Defaults are in `references/question-bank.md`.
- **Track every default they accept** — put its key in the `assumed` list. The spreadsheet labels those cells ASSUMPTION.
- **Use their words, not finance jargon.** Say "how many new customers a month", not "acquisition velocity".
- **Flag heroic numbers, don't refuse them.** E.g. new-customer growth above 10%/month for 3+ years, gross margin above 90% for a physical product, or zero marketing with fast growth. Say why once, let them decide.
- **Keep it simple.** No cap tables, no balance sheets, no tax, no debt. If they want those, tell them to take this model to an accountant once they've raised.

## The interview (5 short rounds)

**Round 1 — The basics**
- Company name, and what you sell in one sentence.
- Are you selling yet? (If no: what month do you expect your first sale?)
- 3 or 5 years? (Default 3. 5 for hardware or anything with a long build.)
- When should month 1 be? (Default: next month.)

**Round 2 — Cash and the raise**
- Cash in the bank today.
- How much are you hoping to raise, and when do you expect it to close?
- What will the money pay for? Get 2–6 lines with rough amounts (hires, marketing, product build, equipment, reserve). This becomes the "Use of funds" table.

**Round 3 — Sales**
- Is it recurring (they pay every month) or one-time sales?
- Price per customer — per month if recurring, per sale if one-time. If they price per year, divide by 12.
- Paying customers today.
- New customers per month — now, or right after launch.
- How fast does that grow each month? (Default 5%.)
- Recurring only: what % cancel each month? (Default 3%.)
- Of each $1 of revenue, how much is left after the direct cost of delivering it? (Gross margin; defaults by business type in the question bank.)

**Round 4 — Costs**
- Do the founders pay themselves? Total per month.
- Hires you plan to make: role, monthly salary, start month. Ask whether each hire waits for the raise — if so, start month = raise month. Max 8.
- Marketing spend per month.
- Everything else per month (rent, software, insurance, legal, accounting).
- Any big one-time cost? (Equipment, tooling, inventory, a build-out.) Amount and month.

**Round 5 — Raise scenarios**
- Which raise amounts should we compare? Default: $250k, $500k, $750k, $1M, $1.5M — always include their target.

Before building, **read back a short summary** of the numbers and ask if anything looks off. Then build.

## answers.json

Percents are whole numbers (`3` means 3%). Months are counted from the model's first month (1 = first month).

```json
{
  "company_name": "Acme",
  "start_date": "2026-11-01",
  "years": 3,
  "cash_today": 60000,
  "raise_amount": 500000,
  "raise_month": 3,
  "revenue_start_month": 1,
  "customers_today": 12,
  "new_customers_per_month": 3,
  "new_customer_growth": 6,
  "price": 400,
  "recurring": true,
  "churn": 3,
  "gross_margin": 80,
  "founder_pay": 8000,
  "other_opex": 4000,
  "opex_increase": 5,
  "marketing": 3000,
  "payroll_load": 20,
  "one_time_amount": 0,
  "one_time_month": 1,
  "hires": [{"role": "Engineer", "monthly_salary": 9000, "start_month": 3}],
  "use_of_funds": [{"item": "Engineering hire", "amount": 250000}],
  "raise_scenarios": [250000, 500000, 750000, 1000000],
  "assumed": ["churn", "payroll_load"]
}
```

Full examples: `scripts/example_saas.json` (subscription, in revenue) and `scripts/example_prerevenue.json` (hardware, pre-revenue, one-time sales).

If `python3` or `openpyxl` is missing, tell the founder to run `pip3 install openpyxl` and retry.

## After building — walk them through it

Report the printed headline in plain English: runway, when cash would run out, first profitable month, revenue in year 1 and the last year, and the runway at each raise amount. Then point out the one or two things that matter most, e.g.:

- "At $250k you run out in month 17 — before you're profitable in month 22. That's the gap an investor will see."
- "The smallest raise that never dips below $0 is about $263k — your $500k ask gives you a cushion."
- "Use of funds totals $425k against a $500k raise — $75k is unallocated."
- Whether the use-of-funds story matches the spending in the model (e.g. they said "two engineers" but listed one hire).

Then show them how to use it:

- **Knobs sheet** — the only sheet to edit. Yellow cells with blue text are inputs. Results and a cash chart sit on the right and update instantly.
- **Monthly** — the month-by-month math. Don't type over these; change the knobs instead.
- **Annual** — year totals for a pitch deck.
- **Raise Scenarios** — runway side by side for different raise amounts. Edit the amounts in the yellow cells.

Suggest 2–3 knobs to try, tied to their biggest risk: *"Cut new customers per month in half — how does runway change?"* *"Push your first sale back 3 months."*

## How the model works (if they ask)

- New customers start at the month of first revenue and grow by the monthly growth %.
- Recurring: customers = last month's customers minus churn, plus new ones. Revenue = customers × monthly price. One-time: revenue = sales that month × price.
- Cost to deliver = revenue × (1 − gross margin).
- Expenses = founder pay + hires (from their start month) + payroll taxes/benefits % + marketing + operating costs (rising yearly by the % knob) + the one-time spend.
- Cash = last month's cash + profit/loss + the raise in the month it closes.
- Runway = months until cash first goes below $0.
- Spending doesn't change with the raise amount — the Raise Scenarios sheet answers "same plan, different check size". To model a bigger plan with a bigger raise, add hires on the Knobs sheet.
