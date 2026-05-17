# RISE Discovery Lab

RISE Discovery Lab is a public-data portfolio prototype exploring how an intent-aware search, ranking, recommendation, and elevation system could improve premium activewear product discovery. The prototype uses public observations, public lululemon-facing product image URLs, and synthetic product attributes; it does not use internal lululemon data or confidential systems.

## Run Locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Verify

```bash
npm test
npm run build
```

## Key Demo Queries

- `leggings for hot yoga`
- `pants like Align but more supportive`
- `gift for runner under $100`
- `black running shorts with pockets`
- `travel pants for work`
- `complete this look`
- `soft hoodie in trending color`
- `training tank with support`

## What The MVP Shows

- Natural-language intent parsing for category, activity, collection, color, price, gift, comparison, outfit, sale, and feature intent.
- A transparent hybrid ranking score using lexical relevance, semantic similarity, attribute match, intent fit, quality, availability, personalization, merch elevation, and guardrail penalties.
- A 100+ item local catalog with public lululemon-facing images mapped to product families where available.
- A rebuilt local catalog index used to verify the expanded search surface.
- Recommendation modules for similar products, complete the look, activity recommendations, gifts, and comparison alternatives.
- A guided stylist at `/stylist` that converts a 4-step quiz into a ranked search query.
- A merchandiser console with boost, bury, pin, collection, color, activity, inventory, campaign, and markdown rules.
- An A/B test simulator at `/ab-test` with paired bootstrap confidence intervals and p-values for ranker presets.
- A catalog and bias audit at `/audit` comparing catalog distribution against surfaced top-results by gender, category, and price band.
- A mock analytics dashboard with operating metrics and query audit gaps.
- A PM opportunity report at `/opportunities` that turns judgment-set results and catalog attribute gaps into a prioritized experiment backlog.
- A concise case study mapping the prototype to Senior PM Search and Elevation responsibilities.

## Data Disclaimer

The demo catalog uses public observations, public lululemon-facing product image URLs, and synthetic attributes for portfolio purposes. It is not live, complete, scraped, internal, or confidential. Prices, inventory, ratings, reviews, attributes, and campaign priorities are illustrative.

## Architecture

```text
Catalog -> Local Search Index
Query -> Intent Parser -> Hybrid Ranker -> MMR Diversity -> Product Grid
                         -> Recommendation Engine -> PDP modules
Merch Rules -> Guardrails -> Ranker
Mock Events -> Analytics Dashboard
Evaluation Judgments -> Opportunity Report -> PM Backlog
Evaluation Judgments -> A/B Test Simulator + Failure Mode Explorer
Catalog + Top Results -> Bias Audit
```

## Product Decisions

- Keep V1 deterministic and API-key free so reviewers can run it locally.
- Use local product attributes instead of live scraping to avoid data-quality and policy risk.
- Make every score explainable so merch, analytics, engineering, and PM stakeholders can debate ranking tradeoffs.
- Keep merch elevation constrained by relevance guardrails; business priority can help relevant items, but not force irrelevant items to the top.
- Treat analytics as a PM operating model, not production telemetry.
- Use offline relevance metrics before online experiments so ranking changes have a measurable quality gate.

## Demo Script

1. Search `leggings for hot yoga`.
2. Show parsed intent and top-ranked product explanations.
3. Open a top product and show Similar Products and Complete the Look.
4. Search `pants like Align but more supportive`.
5. Show how comparison intent changes the ranking.
6. Go to `/stylist` and show structured discovery feeding the same ranker.
7. Go to `/evaluation` and show failure-mode classification.
8. Go to `/ab-test` and compare ranker presets.
9. Go to `/audit` and show catalog versus surfaced distribution.
10. Go to `/merch`, boost a campaign color, and inspect before/after impact.
11. Go to `/opportunities` and review the prioritized PM backlog.
12. Go to `/analytics` and review mock metrics plus query audit gaps.
13. Go to `/case-study` and explain the RISE PM thesis.
