# Changelog

## Unreleased

### Docs

- Illustrate the shelf comparison and GET response, the shopping planner and regional weights in the README. Check the SVG files and displayed values against the local API.

## 1.4.0 — 2026-12-12

### Added

- Read prices and sizes with European, Swiss and Indian grouping, decimal commas, non-breaking spaces and Arabic separators. Accept Arabic-Indic, Persian, Devanagari, Bengali, Thai and full-width digits.
- Parse pack counts before or after the size, nested packs and expressions such as `12-pack 330ml`, `2 paquets de 12 × 330 ml` and `500克 × 6袋`.
- Add optional `need` to GET and POST comparisons, including batches and the demo. Each offer shows packs needed, cost and leftover. The least-cost plan can mix offers and reprices the selected counts with promotions, tax and cash rounding per offer. Unit-price rankings remain separate.
- Bound the search to 128 summed ceiling counts and 6000 candidate transitions per request. A search above either limit returns 422 WORK_LIMIT_EXCEEDED. Benchmarks cover both mixed searches and maximum quantities.
- Resolve numbering extensions once per currency catalog to reduce CPU time on locale changes.
- Add strong ETags, If-None-Match, 304 and stale-while-revalidate to public catalogs, the docs page, OpenAPI and the text reference. Browser clients can send the validator and read the ETag.
- Add keyboard navigation, linked and announced field errors, focus handling, narrow-screen result cards, reduced motion, high contrast styles and bidirectional isolation. Results follow the selected locale’s text direction.
- Document curl and fetch quick starts, status, limits, errors, versioning and Postman or Insomnia import. Check the OpenAPI operation metadata, paths, references and examples against the app. Include localized input and shopping plans in the examples.

### Changed

- Migration for numeric strings: the locale resolves ambiguous groups. Without a locale, `1,500 kg` now means 1500 kg and a warning lists both readings. To keep the former 1.5 kg reading, use `locale=de-DE` or write `1.5 kg` with English settings. JSON numbers keep their numeric meaning.
- Locale lookup falls back through supported parent tags and finally English. Read `locale` for the number locale in use and `locale_requested` for a differing original tag. Malformed tags still return 400.
- Errors always include nullable `field` and `pointer` plus a `docs` link. Read `pointer` for a query name or POST JSON Pointer. Clients checking only 400 should also handle 413 for oversized URLs, 415 for unsupported content types and 422 for semantic validation and work limits. Error codes remain stable.
- Public reference clients sending If-None-Match should reuse the cached representation on 304. Private calculations, health checks and errors remain uncached.

## 1.3.0 — 2026-12-12

### Fixed

- Preserve significant symbol case. Replace incorrect spellings with the exact listed symbol or a word such as megabyte. Unsupported bit and milli-energy symbols now return UNKNOWN_UNIT.
- Parse numeric size strings and multipacks with a comparison unit override before looking for a suffix.
- Settle shrinkflation baskets after tax with the same half-up rule used for all pricing operations. Use tax_percent_exact to recover the rate.
- Keep free offers separate from positive prices. Show extra decimal places for sub-minor prices and distinguish exact ties from tolerance ties.
- Prevent caching of calculations, POST, health and errors. Return sanitized 500 responses for unexpected failures with CORS.
- Stop writing labels and prices into the page URL. Share links require confirmation and use fragments. Existing query links still open for review.
- Bound processing per request. Split batches above 12 price jobs or 10 comparisons and 20 total offers. Oversized batches now return 422 WORK_LIMIT_EXCEEDED. Reuse formatters and reference data.
- Align OpenAPI inputs, headers, examples, spreadsheet limits and privacy notes with runtime behavior.

### Added

- Exact rate and basket strings, display precision and optional cash_increment after accounting settlement.
- In-process benchmarks, a hash-based page policy, browser security headers and an endpoint retirement policy.

## 1.2.0 — 2026-12-12

- Expand the worldwide registry to 151 units in eight dimensions, including data, energy and mean-duration time.
- Add native aliases, exact rational factors, regional defaults with warnings, source citations and convention notes.
- Add currency, locale and region references and localized dropdown groups for units.
- Support tax, before-tax comparisons, per-offer regions and unit overrides, and Unicode numbering systems.
- Rebuild the comparison page with grouped selects, filtered locale/currency lists, deal controls, ranked results, copy buttons, worldwide presets and shareable links.
- Add exact conversion and round-trip checks for every unit and checks for every advertised locale.
- Refresh real examples, publish complete reference schemas, and add security and maintenance templates.

## 1.1.0 — 2026-12-12

### Rate limiting

- Limit requests to 120 per minute per IP address in each Cloudflare location.
- Exempt GET health checks and OPTIONS preflight; allow requests when the binding is missing or fails.
- Return 429 with Retry-After: 60, CORS and no-store headers when limited.
- Document the short-lived IP counter, limits and retry behavior.

## 1.0.0 — 2026-12-11

- Unit registry for mass, volume, count, length and area.
- Pack parsing, nested multipacks, fractions and decimal commas.
- Exact unit pricing, requested units, currency formatting and minor-unit rounding.
- Consistent response rounding: percentages to 2 decimals, money to currency precision, and all numeric fields to at most 10 significant digits.
- Comparison of 2–20 offers, tied prices, dense ranks and savings.
- Five deal types with totals for the quantity actually purchased.
- Density-based mass and volume comparison, conversion and shrinkflation checks.
- Batches of up to 100 pricing or comparison jobs.
- Public documentation page, live demo, OpenAPI 3.1 and text reference.
- CORS, structured errors and bounded request bodies.
