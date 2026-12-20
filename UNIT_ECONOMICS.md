# Unit Economics (`UNIT_ECONOMICS.md`)

## What a converted Meterline customer is worth (LTV)
Meterline sells committed-use API capacity at **20% off list** plus a routing gateway. Modeling a conservative **Seed–Series B target customer**:

- **Pre-optimization spend:** `$15,000/month` (`$180,000/year`)
- **Post-optimization spend routed through Meterline:** `$8,000/month` (`$96,000/year` billed ARR after the customer keeps downgrade/caching gains)
- **Gross margin:** **28%** (wholesale volume/reserved discounts around 35–40%, resold at 20% off list, plus gateway routing fee minus ~8–10% infra overhead)
- **Annual gross profit:** `$96,000 × 0.28 = $26,880/year` (`$2,240/month`)
- **Effective lifetime:** **24 months** (capped conservatively even at 2% monthly churn)
- **LTV (gross-profit basis):** `$2,240 × 24 = $53,760`

## Customer acquisition cost (CAC) by GTM channel
TrimLine itself runs cheaply (**≤ $200/month** fixed hosting + capped `$5/day` LLM intake), so CAC is mainly founder/engineer time valued at `$75/hour`:

| Channel | Monthly cost | Customers / mo | CAC |
| --- | --- | --- | --- |
| Warm founder/CTO DMs (10 hrs) | `$750` | `1.0` | `$750` |
| `Show HN` / methodology posts (12 hrs) | `$900` | `1.5` | `$600` |
| Newsletters & Discord (6 hrs) | `$450` | `0.8` | `$560` |
| `/r/:id` organic share loop | `$50` | `0.7` | `$70` |
| **Blended** | **`$2,150`** (+ `$150` infra) | **`4.0`** | **`$575`** |

Adding sales engineering time (4 hrs × `$100/hr` × 4 calls per close = `$1,600`), **total CAC ≈ `$2,175`**.

- **LTV : CAC:** `$53,760 / $2,175 ≈ 24.7 : 1`
- **Payback:** `$2,175 / $2,240 ≈ 1.0 month` of gross profit

## Required funnel conversion rates
With **1,000 visitors/month** → **250 completed reports (25%)**:
- **Report → saved email:** **12%** (`30` leads/mo)
- **Lead → high-savings (`>$1k/mo`) call booked:** **15%** (`4.5` calls/mo; `1.8%` of reports)
- **Call → paying customer:** **25%** (`1.1` new customers/mo)

`1.1 × $26,880 = $29,568/yr` in gross profit added per month. Break-even takes roughly **1 customer every 2 months** (`0.2%` report-to-customer conversion).

## Driving $1M ARR in 18 months
At `$96,000` billed ARR per customer: **11 active customers** (~13 closed deals over 18 months = `0.75/month`).

On the **stricter net gross-profit ARR bar** (`$26,880/customer/yr`): **37 active customers** (~42 closed deals = **`2.3 new customers/month`**). For TrimLine alone to hit that:
1. **Scale traffic ~2.3×:** `2,300` monthly visitors via recurring pricing-diff posts, SEO comparison pages, and `/r/:id` shares.
2. **Hold funnel rates:** `25%` report completion (`575` reports) → `12%` email capture (`69` leads) → `15%` call booked (`10.3` calls) → `23%` close = **`2.3 customers/mo`**.
3. **Protect margin:** sustain **≥ 25–30%** gross margin against direct provider enterprise discounts.
4. **Keep trust high:** zero double-counting and verified pricing sources so high-spend engineers actually book the call.
