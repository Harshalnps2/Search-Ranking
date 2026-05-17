# Product Spec

## Objective

Build a functional portfolio MVP showing how a Senior Product Manager could approach search, ranking, recommendations, and merchandiser elevation for premium activewear discovery.

## MVP Thesis

Strong brand curation and taxonomy become more powerful when guest intent, product attributes, behavior proxies, inventory, and business priorities are connected through a transparent ranking and recommendation system.

## Scope

Included:

- Search box with natural-language intent parsing.
- Filterable product grid.
- Transparent hybrid ranking score.
- Recommendation modules with why-recommended copy.
- Merchandiser elevation console with relevance guardrails.
- Mock product discovery metrics dashboard.
- Portfolio case study.
- Local synthetic/public-inspired data only.

Not included:

- Checkout.
- Login.
- Live scraping.
- Internal lululemon data.
- Real-time behavioral model training.
- Production vector infrastructure.

## Core Routes

- `/`: search, filters, ranking explanations, guest profile, recommendation module, mock event log.
- `/product/[id]`: product detail, ranking explanation, similar products, complete the look, size/fit guidance.
- `/merch`: rule builder, before/after ranking, guardrail warnings.
- `/analytics`: metric cards, charts, and query audit.
- `/case-study`: PM case study and roadmap.

## Ranking Formula

```text
finalScore =
  0.25 * lexicalRelevance
+ 0.20 * semanticRelevance
+ 0.20 * attributeMatch
+ 0.10 * intentMatch
+ 0.10 * productQuality
+ 0.05 * availability
+ 0.05 * personalization
+ 0.05 * merchElevation
- guardrailPenalty
```

## Guardrail Principle

Merchandising can elevate relevant products, but cannot force irrelevant products into the top results.

## Success Criteria

- Demo queries produce plausible top results.
- Product pages show recommendations and why copy.
- Merch boosts visibly affect relevant products.
- Irrelevant boosts are constrained by guardrails.
- Analytics and case study explain the PM operating model.
