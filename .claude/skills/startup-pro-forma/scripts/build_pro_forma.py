#!/usr/bin/env python3
"""Build a simple, editable startup pro forma (.xlsx) from an answers.json file.

Usage:
    python3 build_pro_forma.py answers.json [output.xlsx]

Every number in the workbook is either a blue input on the Knobs sheet or a live
Excel formula that points back to one, so changing a knob changes everything.
The script also runs the same math in Python and prints the headline results,
so Claude can report them without opening Excel.

Requires: openpyxl  (pip install openpyxl)
"""
import json
import sys
from datetime import date, datetime

try:
    from openpyxl import Workbook
    from openpyxl.chart import LineChart, Reference
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.utils import get_column_letter
    from openpyxl.worksheet.datavalidation import DataValidation
except ImportError:
    sys.exit("openpyxl is not installed. Run:  pip3 install openpyxl")

MAX_HIRES = 8
MAX_FUNDS_LINES = 6
MAX_SCENARIOS = 6

# ---------------------------------------------------------------- styles
BLUE = Font(color="0000CC")
BOLD = Font(bold=True)
TITLE = Font(bold=True, size=16)
SECTION = Font(bold=True, color="FFFFFF")
SECTION_FILL = PatternFill("solid", fgColor="2F4F6F")
INPUT_FILL = PatternFill("solid", fgColor="FFF8DC")
RESULT_FILL = PatternFill("solid", fgColor="E8F4EA")
HELPER = Font(color="999999", italic=True)
NOTE = Font(color="666666", italic=True, size=9)
THIN = Side(style="thin", color="BBBBBB")
BOX = Border(top=THIN, bottom=THIN, left=THIN, right=THIN)

USD = '$#,##0;[Red]-$#,##0'
PCT = '0.0%'
NUM = '#,##0'
NUM1 = '#,##0.0'
MON = 'mmm yyyy'

# ---------------------------------------------------------------- knob layout
# key -> (row, label, format, note)
KNOBS = [
    ("section", "COMPANY"),
    ("company_name", "Company name", None, ""),
    ("start_date", "First month of the model", MON, "Month 1 of every sheet."),
    ("section", "CASH & FUNDRAISE"),
    ("cash_today", "Cash in the bank today", USD, "What you have before this raise."),
    ("raise_amount", "Raise amount", USD, "Try 250,000 vs 500,000 and watch runway move."),
    ("raise_month", "Month the raise closes", NUM, "1 = first month of the model."),
    ("section", "SALES"),
    ("revenue_start_month", "Month of first revenue", NUM, "1 = already selling. Pre-revenue? Put the month you expect your first sale."),
    ("customers_today", "Paying customers today", NUM, "0 if pre-revenue."),
    ("new_customers_per_month", "New customers per month (at start)", NUM1, "Sales velocity: how many new customers / sales per month when revenue starts."),
    ("new_customer_growth", "Monthly growth in new customers", PCT, "How fast velocity grows each month. 5% doubles it in ~14 months."),
    ("price", "Price per customer", USD, "Per MONTH if recurring; per SALE if one-time."),
    ("recurring", "Recurring revenue? (Yes/No)", None, "Yes = subscription (customers stay and pay monthly). No = one-time sales."),
    ("churn", "Monthly churn (recurring only)", PCT, "% of customers who cancel each month. Ignored for one-time sales."),
    ("gross_margin", "Gross margin", PCT, "What's left of each $1 of revenue after the direct cost to deliver it."),
    ("section", "COSTS"),
    ("founder_pay", "Founder pay per month (all founders)", USD, "0 if founders are unpaid."),
    ("other_opex", "Other operating costs per month", USD, "Rent, software, insurance, legal, accounting, travel..."),
    ("opex_increase", "Yearly increase in operating costs", PCT, "Applied at the start of each new year."),
    ("marketing", "Marketing spend per month", USD, "Ads, events, content, sales tools."),
    ("payroll_load", "Payroll taxes & benefits", PCT, "% added on top of all salaries. 15-25% is typical."),
    ("one_time_amount", "One-time spend", USD, "Equipment, build-out, product development, inventory buy..."),
    ("one_time_month", "Month of one-time spend", NUM, ""),
]

PCT_KEYS = {"new_customer_growth", "churn", "gross_margin", "opex_increase", "payroll_load"}

# Monthly sheet rows
M_MONTH, M_DATE, M_YEAR = 1, 2, 3
M_NEW, M_CUST, M_REV, M_COGS, M_GP = 5, 6, 7, 8, 9
M_FOUNDER, M_HIRES, M_LOAD, M_MKT, M_OPEX, M_ONETIME, M_EXP = 11, 12, 13, 14, 15, 16, 17
M_PROFIT, M_RAISE, M_CASH = 19, 20, 21
M_NORAISE, M_ALIVE, M_PREPROFIT = 24, 25, 26


def pct(v):
    """answers.json uses whole percents (3 means 3%)."""
    return (v or 0) / 100.0


def load_answers(path):
    with open(path) as f:
        a = json.load(f)
    d = a.get("start_date") or date.today().replace(day=1).isoformat()
    a["start_date"] = datetime.strptime(d[:10], "%Y-%m-%d").date().replace(day=1)
    a.setdefault("years", 3)
    if a["years"] not in (3, 5):
        sys.exit("years must be 3 or 5")
    a.setdefault("recurring", True)
    a.setdefault("hires", [])
    a.setdefault("use_of_funds", [])
    a.setdefault("assumed", [])
    a.setdefault("raise_scenarios", [250000, 500000, 750000, 1000000, 1500000])
    for k in ("cash_today", "raise_amount", "customers_today", "new_customers_per_month",
              "price", "founder_pay", "other_opex", "marketing", "one_time_amount",
              "new_customer_growth", "churn", "gross_margin", "opex_increase", "payroll_load"):
        a.setdefault(k, 0)
    a.setdefault("raise_month", 1)
    a.setdefault("revenue_start_month", 1)
    a.setdefault("one_time_month", 1)
    if len(a["hires"]) > MAX_HIRES:
        sys.exit(f"At most {MAX_HIRES} hires")
    if len(a["use_of_funds"]) > MAX_FUNDS_LINES:
        sys.exit(f"At most {MAX_FUNDS_LINES} use-of-funds lines")
    a["raise_scenarios"] = a["raise_scenarios"][:MAX_SCENARIOS]
    return a


# ---------------------------------------------------------------- python mirror of the formulas
def simulate(a, raise_amount=None):
    """Same math as the workbook formulas. Used for the printed summary and for tests."""
    n = a["years"] * 12
    R = a["raise_amount"] if raise_amount is None else raise_amount
    g, churn, gm = pct(a["new_customer_growth"]), pct(a["churn"]), pct(a["gross_margin"])
    load, inc = pct(a["payroll_load"]), pct(a["opex_increase"])
    rs = a["revenue_start_month"]
    out = {k: [] for k in ("new", "cust", "rev", "exp", "profit", "cash", "noraise")}
    cust_prev, cash, noraise = a["customers_today"], a["cash_today"], a["cash_today"]
    for m in range(1, n + 1):
        year = -(-m // 12)
        new = 0 if m < rs else a["new_customers_per_month"] * (1 + g) ** (m - rs)
        cust = cust_prev * (1 - churn) + new if a["recurring"] else new
        rev = 0 if m < rs else cust * a["price"]
        gp = rev * gm
        hires = sum(h["monthly_salary"] for h in a["hires"] if h["start_month"] <= m)
        payroll = a["founder_pay"] + hires
        exp = (payroll + payroll * load + a["marketing"]
               + a["other_opex"] * (1 + inc) ** (year - 1)
               + (a["one_time_amount"] if m == a["one_time_month"] else 0))
        profit = gp - exp
        cash += profit + (R if m == a["raise_month"] else 0)
        noraise += profit
        for k, v in (("new", new), ("cust", cust), ("rev", rev), ("exp", exp),
                     ("profit", profit), ("cash", cash), ("noraise", noraise)):
            out[k].append(v)
        cust_prev = cust
    return out


def runway(cash):
    for i, c in enumerate(cash):
        if c < 0:
            return i
    return None  # never runs out inside the horizon


def breakeven(profit):
    for i, p in enumerate(profit):
        if p > 0:
            return i + 1
    return None


# ---------------------------------------------------------------- workbook
def section(ws, row, text, width=3):
    for c in range(1, width + 1):
        ws.cell(row=row, column=c).fill = SECTION_FILL
    ws.cell(row=row, column=1, value=text).font = SECTION


def build(a, out_path):
    n = a["years"] * 12
    last = get_column_letter(n + 1)
    wb = Workbook()
    wb.calculation.fullCalcOnLoad = True

    # ============================== Knobs
    ks = wb.active
    ks.title = "Knobs"
    ks.column_dimensions["A"].width = 40
    ks.column_dimensions["B"].width = 16
    ks.column_dimensions["C"].width = 58
    ks.column_dimensions["D"].width = 3
    ks.column_dimensions["E"].width = 38
    ks.column_dimensions["F"].width = 22
    ks["A1"] = f"{a.get('company_name', 'Startup')} — Pro Forma"
    ks["A1"].font = TITLE
    ks["A2"] = ("Change the yellow cells (blue text). Everything else recalculates. "
                "Cells marked ASSUMPTION are placeholders — replace them with your real numbers.")
    ks["A2"].font = NOTE

    K = {}
    row = 4
    for item in KNOBS:
        if item[0] == "section":
            section(ks, row, item[1])
            row += 1
            continue
        key, label, fmt, note = item
        val = a.get(key)
        if key == "recurring":
            val = "Yes" if a["recurring"] else "No"
        elif key in PCT_KEYS:
            val = pct(val)
        ks.cell(row=row, column=1, value=label)
        c = ks.cell(row=row, column=2, value=val)
        c.font, c.fill, c.border = BLUE, INPUT_FILL, BOX
        if fmt:
            c.number_format = fmt
        if key in a["assumed"]:
            note = "ASSUMPTION — replace with your number. " + note
        ks.cell(row=row, column=3, value=note).font = NOTE
        K[key] = f"Knobs!$B${row}"
        row += 1

    dv = DataValidation(type="list", formula1='"Yes,No"', allow_blank=False)
    ks.add_data_validation(dv)
    dv.add(K["recurring"].split("!")[1].replace("$", ""))

    # hires table
    row += 1
    section(ks, row, "PLANNED HIRES")
    row += 1
    for col, h in enumerate(("Role", "Monthly salary", "Start month (1 = first month)"), 1):
        ks.cell(row=row, column=col, value=h).font = BOLD
    row += 1
    hire_first = row
    for i in range(MAX_HIRES):
        h = a["hires"][i] if i < len(a["hires"]) else {}
        for col, key, fmt in ((1, "role", None), (2, "monthly_salary", USD), (3, "start_month", NUM)):
            c = ks.cell(row=row, column=col, value=h.get(key))
            c.font, c.fill, c.border = BLUE, INPUT_FILL, BOX
            if fmt:
                c.number_format = fmt
        row += 1
    hire_last = row - 1
    HIRE_SAL = f"Knobs!$B${hire_first}:$B${hire_last}"
    HIRE_START = f"Knobs!$C${hire_first}:$C${hire_last}"
    ks.cell(row=row, column=1, value="Leave unused rows blank. Hire after the raise? Set start month = raise month.").font = NOTE

    # use of funds (reference only — the model spends what the knobs above say)
    row += 2
    section(ks, row, "USE OF FUNDS (what the raise pays for)")
    row += 1
    funds_first = row
    for i in range(MAX_FUNDS_LINES):
        u = a["use_of_funds"][i] if i < len(a["use_of_funds"]) else {}
        c1 = ks.cell(row=row, column=1, value=u.get("item"))
        c2 = ks.cell(row=row, column=2, value=u.get("amount"))
        for c in (c1, c2):
            c.font, c.fill, c.border = BLUE, INPUT_FILL, BOX
        c2.number_format = USD
        row += 1
    ks.cell(row=row, column=1, value="Total planned").font = BOLD
    ks.cell(row=row, column=2, value=f"=SUM(B{funds_first}:B{row - 1})").number_format = USD
    ks.cell(row=row + 1, column=1, value="Raise not yet allocated")
    ks.cell(row=row + 1, column=2, value=f"={K['raise_amount']}-B{row}").number_format = USD
    ks.cell(row=row + 2, column=1, value=("This list is your story for investors. The model's spending comes from "
                                          "the hires, marketing and costs above — make sure they match.")).font = NOTE

    # results panel
    MC = lambda r: f"Monthly!$B${r}:${last}${r}"
    res = [
        ("WHERE YOU'D BE", None, None),
        ("Runway (months of cash)",
         f'=IF(SUM({MC(M_ALIVE)})={n},"{n}+ (never runs out)",SUM({MC(M_ALIVE)}))', NUM),
        ("Cash runs out in",
         f'=IF(SUM({MC(M_ALIVE)})={n},"Not within {a["years"]} years",EDATE({K["start_date"]},SUM({MC(M_ALIVE)})))', MON),
        ("Lowest cash balance", f"=MIN({MC(M_CASH)})", USD),
        ("First profitable month",
         f'=IF(SUM({MC(M_PREPROFIT)})={n},"Not within {a["years"]} years",EDATE({K["start_date"]},SUM({MC(M_PREPROFIT)})))', MON),
        ("Cash at end of model", f"=INDEX({MC(M_CASH)},{n})", USD),
        ("Smallest raise that never goes below $0", f"=MAX(0,-MIN({MC(M_NORAISE)}))", USD),
        ("", None, None),
        ("Year 1 revenue", "=Annual!B3", USD),
        (f"Year {a['years']} revenue", f"=Annual!{get_column_letter(a['years'] + 1)}3", USD),
        (f"Customers at end of year {a['years']}", f"=Annual!{get_column_letter(a['years'] + 1)}9", NUM),
    ]
    r0 = 4
    for i, (label, formula, fmt) in enumerate(res):
        r = r0 + i
        if formula is None:
            if label:
                ks.cell(row=r, column=5).fill = SECTION_FILL
                ks.cell(row=r, column=6).fill = SECTION_FILL
                ks.cell(row=r, column=5, value=label).font = SECTION
            continue
        ks.cell(row=r, column=5, value=label)
        c = ks.cell(row=r, column=6, value=formula)
        c.fill, c.font, c.border = RESULT_FILL, BOLD, BOX
        c.number_format = fmt
        c.alignment = Alignment(horizontal="right")
    ks.cell(row=r0 + len(res), column=5,
            value="'Smallest raise' assumes the money arrives before cash dips below zero.").font = NOTE
    ks.freeze_panes = "A4"

    # ============================== Monthly
    ms = wb.create_sheet("Monthly")
    ms.column_dimensions["A"].width = 34
    labels = {
        M_MONTH: "Month #", M_DATE: "Month", M_YEAR: "Year",
        M_NEW: "New customers", M_CUST: "Paying customers", M_REV: "Revenue",
        M_COGS: "Cost to deliver (COGS)", M_GP: "Gross profit",
        M_FOUNDER: "Founder pay", M_HIRES: "Hires payroll", M_LOAD: "Payroll taxes & benefits",
        M_MKT: "Marketing", M_OPEX: "Operating costs", M_ONETIME: "One-time spend",
        M_EXP: "Total expenses",
        M_PROFIT: "Profit / (loss)", M_RAISE: "Money raised", M_CASH: "CASH BALANCE",
        M_NORAISE: "helper: cash with no raise", M_ALIVE: "helper: 1 = still has cash",
        M_PREPROFIT: "helper: 1 = not yet profitable",
    }
    for r, t in labels.items():
        ms.cell(row=r, column=1, value=t)
    for r in (M_REV, M_GP, M_EXP, M_PROFIT, M_CASH):
        ms.cell(row=r, column=1).font = BOLD
    ms.cell(row=4, column=1, value="REVENUE").font = BOLD
    ms.cell(row=10, column=1, value="EXPENSES").font = BOLD
    ms.cell(row=23, column=1, value="Helper rows (used by Knobs results — don't edit)").font = HELPER
    for r in (M_NORAISE, M_ALIVE, M_PREPROFIT):
        ms.cell(row=r, column=1).font = HELPER

    for m in range(1, n + 1):
        col = m + 1
        L = get_column_letter(col)
        P = get_column_letter(col - 1)
        first = m == 1
        f = {
            M_MONTH: m,
            M_DATE: f"=EDATE({K['start_date']},{L}{M_MONTH}-1)",
            M_YEAR: f"=ROUNDUP({L}{M_MONTH}/12,0)",
            M_NEW: (f"=IF({L}{M_MONTH}<{K['revenue_start_month']},0,"
                    f"{K['new_customers_per_month']}*(1+{K['new_customer_growth']})^({L}{M_MONTH}-{K['revenue_start_month']}))"),
            M_CUST: (f'=IF({K["recurring"]}="Yes",'
                     f"{K['customers_today'] if first else P + str(M_CUST)}*(1-{K['churn']})+{L}{M_NEW},{L}{M_NEW})"),
            M_REV: f"=IF({L}{M_MONTH}<{K['revenue_start_month']},0,{L}{M_CUST}*{K['price']})",
            M_COGS: f"={L}{M_REV}*(1-{K['gross_margin']})",
            M_GP: f"={L}{M_REV}-{L}{M_COGS}",
            M_FOUNDER: f"={K['founder_pay']}",
            M_HIRES: f'=SUMIF({HIRE_START},"<="&{L}{M_MONTH},{HIRE_SAL})',
            M_LOAD: f"=({L}{M_FOUNDER}+{L}{M_HIRES})*{K['payroll_load']}",
            M_MKT: f"={K['marketing']}",
            M_OPEX: f"={K['other_opex']}*(1+{K['opex_increase']})^({L}{M_YEAR}-1)",
            M_ONETIME: f"=IF({L}{M_MONTH}={K['one_time_month']},{K['one_time_amount']},0)",
            M_EXP: f"=SUM({L}{M_FOUNDER}:{L}{M_ONETIME})",
            M_PROFIT: f"={L}{M_GP}-{L}{M_EXP}",
            M_RAISE: f"=IF({L}{M_MONTH}={K['raise_month']},{K['raise_amount']},0)",
            M_CASH: f"={K['cash_today'] if first else P + str(M_CASH)}+{L}{M_PROFIT}+{L}{M_RAISE}",
            M_NORAISE: f"={K['cash_today'] if first else P + str(M_NORAISE)}+{L}{M_PROFIT}",
            M_ALIVE: f"=IF(AND({1 if first else P + str(M_ALIVE)}=1,{L}{M_CASH}>=0),1,0)",
            M_PREPROFIT: f"=IF(AND({1 if first else P + str(M_PREPROFIT)}=1,{L}{M_PROFIT}<=0),1,0)",
        }
        for r, v in f.items():
            c = ms.cell(row=r, column=col, value=v)
            if r == M_DATE:
                c.number_format = MON
                c.font = BOLD
            elif r in (M_MONTH, M_YEAR, M_ALIVE, M_PREPROFIT):
                c.number_format = NUM
            elif r in (M_NEW, M_CUST):
                c.number_format = NUM1
            else:
                c.number_format = USD
            if r in (M_NORAISE, M_ALIVE, M_PREPROFIT):
                c.font = HELPER
            elif r in (M_REV, M_GP, M_EXP, M_PROFIT, M_CASH):
                c.font = BOLD
        ms.column_dimensions[L].width = 12
    ms.freeze_panes = "B4"

    # ============================== Annual
    an = wb.create_sheet("Annual")
    an.column_dimensions["A"].width = 30
    an["A1"] = "Annual summary"
    an["A1"].font = TITLE
    yr_row = f"Monthly!$B${M_YEAR}:${last}${M_YEAR}"
    rows = [
        (3, "Revenue", M_REV, USD), (4, "Gross profit", M_GP, USD), (5, "Gross margin", None, PCT),
        (6, "Total expenses", M_EXP, USD), (7, "Profit / (loss)", M_PROFIT, USD),
        (8, "Money raised", M_RAISE, USD), (9, "Paying customers (year end)", None, NUM),
        (10, "Cash (year end)", None, USD), (11, "Marketing $ per new customer", None, USD),
        (12, "Hires on payroll (year end)", None, NUM),
    ]
    an["A2"] = ""
    for y in range(1, a["years"] + 1):
        C = get_column_letter(y + 1)
        an.column_dimensions[C].width = 15
        h = an.cell(row=2, column=y + 1, value=f"Year {y}")
        h.font, h.alignment = BOLD, Alignment(horizontal="right")
        for r, label, mrow, fmt in rows:
            an.cell(row=r, column=1, value=label)
            if mrow:
                v = f"=SUMIF({yr_row},{y},Monthly!$B${mrow}:${last}${mrow})"
            elif r == 5:
                v = f"=IF({C}3=0,0,{C}4/{C}3)"
            elif r == 9:
                v = f"=INDEX(Monthly!$B${M_CUST}:${last}${M_CUST},{y * 12})"
            elif r == 10:
                v = f"=INDEX(Monthly!$B${M_CASH}:${last}${M_CASH},{y * 12})"
            elif r == 11:
                v = (f"=IF(SUMIF({yr_row},{y},Monthly!$B${M_NEW}:${last}${M_NEW})=0,0,"
                     f"SUMIF({yr_row},{y},Monthly!$B${M_MKT}:${last}${M_MKT})/"
                     f"SUMIF({yr_row},{y},Monthly!$B${M_NEW}:${last}${M_NEW}))")
            else:
                v = f'=COUNTIF({HIRE_START},"<="&{y * 12})'
            c = an.cell(row=r, column=y + 1, value=v)
            c.number_format = fmt
    for r in (3, 7, 10):
        an.cell(row=r, column=1).font = BOLD

    # ============================== Raise scenarios
    rs = wb.create_sheet("Raise Scenarios")
    rs.column_dimensions["A"].width = 22
    for col in "BCDE":
        rs.column_dimensions[col].width = 20
    rs["A1"] = "What if I raise...?"
    rs["A1"].font = TITLE
    rs["A2"] = ("Same plan, same spending, different raise. Edit the yellow amounts. "
                "Raise timing comes from the Knobs sheet.")
    rs["A2"].font = NOTE
    for col, h in enumerate(("Raise amount", "Runway (months)", "Cash runs out", "Lowest cash", "Cash at end"), 1):
        rs.cell(row=4, column=col, value=h).font = BOLD
    helper_top = 6 + MAX_SCENARIOS + 3
    rs.cell(row=helper_top - 1, column=1, value="Helper rows — don't edit").font = HELPER
    for i, amt in enumerate(a["raise_scenarios"]):
        r = 5 + i
        cash_r = helper_top + i * 2
        alive_r = cash_r + 1
        c = rs.cell(row=r, column=1, value=amt)
        c.font, c.fill, c.border, c.number_format = BLUE, INPUT_FILL, BOX, USD
        rs.cell(row=cash_r, column=1, value=f"=\"cash @ \"&TEXT(A{r},\"$#,##0\")").font = HELPER
        rs.cell(row=alive_r, column=1, value="still has cash?").font = HELPER
        for m in range(1, n + 1):
            col = m + 1
            L = get_column_letter(col)
            P = get_column_letter(col - 1)
            rs.cell(row=cash_r, column=col,
                    value=f"=Monthly!{L}{M_NORAISE}+IF(Monthly!{L}{M_MONTH}>={K['raise_month']},$A${r},0)").font = HELPER
            prev = 1 if m == 1 else f"{P}{alive_r}"
            rs.cell(row=alive_r, column=col, value=f"=IF(AND({prev}=1,{L}{cash_r}>=0),1,0)").font = HELPER
        cash_rng = f"$B${cash_r}:${last}${cash_r}"
        alive_rng = f"$B${alive_r}:${last}${alive_r}"
        cells = [
            (2, f'=IF(SUM({alive_rng})={n},"{n}+",SUM({alive_rng}))', NUM),
            (3, f'=IF(SUM({alive_rng})={n},"Not within {a["years"]} yrs",EDATE({K["start_date"]},SUM({alive_rng})))', MON),
            (4, f"=MIN({cash_rng})", USD),
            (5, f"=INDEX({cash_rng},{n})", USD),
        ]
        for col, v, fmt in cells:
            c = rs.cell(row=r, column=col, value=v)
            c.number_format, c.fill, c.border = fmt, RESULT_FILL, BOX
            c.alignment = Alignment(horizontal="right")

    # ============================== chart on Knobs
    ch = LineChart()
    ch.title = "Cash balance by month"
    ch.height, ch.width = 7.5, 16
    ch.y_axis.number_format = '$#,##0'
    ch.y_axis.title = None
    ch.add_data(Reference(ms, min_col=1, max_col=n + 1, min_row=M_CASH, max_row=M_CASH), from_rows=True, titles_from_data=True)
    ch.set_categories(Reference(ms, min_col=2, max_col=n + 1, min_row=M_DATE, max_row=M_DATE))
    ch.x_axis.number_format = 'mmm yy'
    ch.legend = None
    ks.add_chart(ch, "E18")

    wb.save(out_path)


def money(v):
    return f"-${-v:,.0f}" if v < 0 else f"${v:,.0f}"


def summary(a):
    n = a["years"] * 12
    s = simulate(a)
    rw = runway(s["cash"])
    be = breakeven(s["profit"])
    lines = [
        f"Runway: {'never runs out in ' + str(a['years']) + ' years' if rw is None else str(rw) + ' months'}",
        f"Lowest cash: {money(min(s['cash']))}",
        f"First profitable month: {'not within ' + str(a['years']) + ' years' if be is None else 'month ' + str(be)}",
        f"Year 1 revenue: {money(sum(s['rev'][:12]))}   Year {a['years']} revenue: {money(sum(s['rev'][n - 12:]))}",
        f"Cash at end: {money(s['cash'][-1])}",
        f"Smallest raise that never goes below $0: {money(max(0, -min(s['noraise'])))}",
        "Raise scenarios:",
    ]
    for amt in a["raise_scenarios"]:
        r = runway(simulate(a, amt)["cash"])
        lines.append(f"  {money(amt):>12}  ->  {str(n) + '+' if r is None else r} months")
    return "\n".join(lines)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    answers = load_answers(sys.argv[1])
    out = sys.argv[2] if len(sys.argv) > 2 else (
        "".join(ch for ch in answers.get("company_name", "startup") if ch.isalnum() or ch in "-_ ").strip().replace(" ", "-")
        + "-pro-forma.xlsx")
    build(answers, out)
    print(f"Saved {out}\n")
    print(summary(answers))
