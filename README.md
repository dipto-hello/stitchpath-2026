# StitchPath

![CI](https://github.com/dipto-hello/stitchpath-2026/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-1F6E52.svg)
![Stack](https://img.shields.io/badge/React%2019-TypeScript%20%2B%20Tailwind%20v4-141B29.svg)

StitchPath is an apparel merchandising, BOM/FOB costing, and T&A critical-path copilot built for mid-sized export RMG factories and buying houses in Gazipur, Ashulia, Narayanganj, and Dhaka, Bangladesh.

Live demo: https://stitchpath-2026.vercel.app

## What it does

Buyer GSM upgrades, trim additions, lab-dip rejections, and ETD shifts arrive across WhatsApp and email in mixed English and Banglish shorthand. StitchPath parses unstructured threads into strict JSON diffs with verbatim quotes and keeps missing values `null`, while pure TypeScript calculates integer-cent FOB/CM margins, flags Chattogram vessel cutoff risk, and requires human merchandiser sign-off before risky change orders lock.

Because this public demo ships zero hardcoded API keys, it runs openly with the persistent badge `"AI Unavailable — Deterministic Fallback Mode"`. All 12 seeded purchase orders are **Synthetic Demo Data** stored solely in browser `localStorage`, and all financial market figures on `/pitchdeck` are labeled **Projection**.

## Architecture

```mermaid
flowchart LR
    UI["React 19 UI (14 Routes)"] --> AgentA["Agent A Harness (1,200c cap, Fallback)"]
    AgentA --> Rules["Rules Lookup (R-01..R-12)"]
    Rules --> Engine["Pure TS Engine (Integer USD Cents)"]
    Engine --> Gate["Human Merchandiser Approval Gate"]
    Gate --> AgentB["Agent B Counter-Offer Drafter (Read-only)"]
    Gate --> Store["localStorage + Timestamped Audit Log"]
```

## Live feature matrix (F1-F10)

| ID | Capability | Route | Action link | Status |
| --- | --- | --- | --- | --- |
| F1 | Create Style PO Record | `/app` | [Run F1](https://stitchpath-2026.vercel.app/app?tab=queue) | Built |
| F2 | Parse Buyer Thread with Rule Citations | `/app` | [Run F2](https://stitchpath-2026.vercel.app/app?tab=parser) | Built |
| F3 | Deterministic BOM/CM/FOB Calculator | `/app` | [Run F3](https://stitchpath-2026.vercel.app/app?tab=costing&po=SP-2601) | Built |
| F4 | Human Approval Gate & Audit Log | `/app` | [Run F4](https://stitchpath-2026.vercel.app/app?tab=approval) | Built |
| F5 | Boundary & State-Jump Guardrails | `/app` | [Run F5](https://stitchpath-2026.vercel.app/app?tab=guardrails) | Built |
| F6 | T&A Cutoff Breach Filter | `/app` | [Run F6](https://stitchpath-2026.vercel.app/app?tab=ta&filter=breach) | Built |
| F7 | Live Admin Policy & Reset Sync | `/admin` | [Run F7](https://stitchpath-2026.vercel.app/admin) | Built |
| F8 | 10-Case AI Harness Self-Eval | `/audit` | [Run F8](https://stitchpath-2026.vercel.app/audit) | Built |
| F9 | US$100M Projection & Global Tabs | `/pitchdeck` | [Run F9](https://stitchpath-2026.vercel.app/pitchdeck) | Built |
| F10 | Schema, JSON Export & Wipe | `/data` | [Run F10](https://stitchpath-2026.vercel.app/data) | Built |

## Deterministic formulas (`src/engine/`)

- Knit consumption: `kg/doz = ((Body + Sleeve + 6) * (HalfChest + 4) * 2 * GSM * 12) / 10,000,000 * (1 + Wastage / 100)`
- Cost of Making: `CM_cents = Math.round((SMV * CPM_cents) / (Efficiency / 100))`
- Total FOB: `Fabric + Trims + WashPrint + CM + CommercialLC` (integer USD cents)
- T&A slack: `Slack_Days = Days_To_Cutoff - Sum(Remaining_Critical_Lead_Days)` (anchored to `2026-12-26` for reproducible demo math)
- Net air-freight penalty: `Math.round(Total_Weight_kg * (450 - 45))` cents

Verified examples:
- `SP-2601` baseline (180 GSM, 10,000 pcs): `2.7562 kg/doz`, Fabric `124¢`, CM `90¢`, Total FOB `US$3.10`, Margin `+US$0.50/pc` (`13.89%`, `+US$5,000.00`).
- `SP-2602` revision (220 GSM organic + `22¢` woven label, target held `US$3.60`): `3.3686 kg/doz`, Fabric `174¢`, Trims `64¢`, Total FOB `US$3.82`, Margin `-US$0.22/pc` (`-6.11%`, `-US$2,200.00` loss).
- `SP-2604` cutoff breach (`Slack_Days = -5`, `2,800 kg`): `US$11,340.00` net air-freight exposure.

## Local setup

```bash
npm install
npm test
npm run build
npm run dev
```

## Database blueprint

`docs/schema.sql` contains the planned multi-tenant PostgreSQL schema with Row-Level Security policies for `style_orders`, `revision_threads`, `ta_milestones`, `domain_rules`, and `audit_events`. It is a blueprint and is not connected to an active cloud database in this demo.

## Disclaimers & limits

- No real buyer contracts, emails, phones, L/C numbers, passwords, or API keys are included.
- Standards referenced (Bangladesh Customs Act 2023, BGMEA/BKMEA UD rules, Labour Act 2006 (2018 amend.), ISO 2859-1 AQL 2.5, EU ESPR/DPP readiness) are design targets, not legal certification.
- Fallback parsing is deterministic and not 100% accurate on arbitrary prose. Live WhatsApp/ERP sync is planned, not connected.
