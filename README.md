# UnitPrice

Enter the price and size of two or more packs and find out which one is really cheaper.

Base URL (deployment placeholder; becomes available after deployment):

```sh
BASE='https://unitprice.nuttakulsv.workers.dev'
```

Use `$BASE` in the examples below. For local requests, set `BASE='http://localhost:8787'` instead. The API is free, requires no key, and permits CORS from every origin.

## Why

A larger pack is not always cheaper, and shelf labels often use different measures. UnitPrice lets shopping apps, spreadsheets and simple tools compare prices using the same unit, including multipacks and common deals.

## Quick start

Run the base URL assignment above first. These response bodies are captured from the app and checked by tests. Object key order and insignificant JSON whitespace do not affect the result.

### Price a pack per kilogram and per 100 grams

```sh
curl "$BASE/v1/unit-price?price=3&size=750g&currency=USD"
```

```json
{
  "count": 1,
  "size_per_item": 750,
  "unit": "g",
  "dimension": "mass",
  "total_base": 750,
  "base_unit": "g",
  "deal": null,
  "quantity": 1,
  "original_price": 3,
  "total": 3,
  "effective_price_per_pack": 3,
  "formatted_total": "$3.00",
  "formatted_effective_price": "$3.00",
  "currency": "USD",
  "locale": "en",
  "price_per_base": 0,
  "per_base_unit": "g",
  "display": {
    "unit": "kg",
    "quantity": 1,
    "price": 4,
    "formatted": "$4.00"
  },
  "per_100": {
    "unit": "g",
    "quantity": 100,
    "price": 0.4,
    "formatted": "$0.40"
  },
  "requested": {
    "unit": "kg",
    "quantity": 1,
    "price": 4,
    "formatted": "$4.00"
  }
}
```

### Compare two offers

```sh
curl "$BASE/v1/compare?offer=3@750g&offer=3.80@1kg"
```

```json
{
  "dimension": "mass",
  "per": "kg",
  "currency": null,
  "locale": "en",
  "tolerance": 0.000001,
  "same_price": false,
  "cheapest": [
    "B"
  ],
  "savings": {
    "per_unit": 0.2,
    "percent": 5,
    "formatted_per_unit": "0.20",
    "compared_with": "A"
  },
  "verdict": "B is 5% cheaper per kg than A.",
  "offers": [
    {
      "label": "A",
      "count": 1,
      "size_per_item": 750,
      "unit": "g",
      "dimension": "mass",
      "total_base": 750,
      "base_unit": "g",
      "deal": null,
      "quantity": 1,
      "original_price": 3,
      "total": 3,
      "effective_price_per_pack": 3,
      "formatted_total": "3.00",
      "formatted_effective_price": "3.00",
      "comparable_total_base": 750,
      "comparable_base_unit": "g",
      "unit_price": 4,
      "formatted_unit_price": "4.00",
      "rank": 2,
      "cheapest": false,
      "difference_from_cheapest": 0.2,
      "percent_above_cheapest": 5.26
    },
    {
      "label": "B",
      "count": 1,
      "size_per_item": 1,
      "unit": "kg",
      "dimension": "mass",
      "total_base": 1000,
      "base_unit": "g",
      "deal": null,
      "quantity": 1,
      "original_price": 3.8,
      "total": 3.8,
      "effective_price_per_pack": 3.8,
      "formatted_total": "3.80",
      "formatted_effective_price": "3.80",
      "comparable_total_base": 1000,
      "comparable_base_unit": "g",
      "unit_price": 3.8,
      "formatted_unit_price": "3.80",
      "rank": 1,
      "cheapest": true,
      "difference_from_cheapest": 0,
      "percent_above_cheapest": 0
    }
  ]
}
```

### Calculate buy two, get one free

```sh
curl "$BASE/v1/deal?price=2.5&deal=bxgy:2,1&qty=3"
```

```json
{
  "deal": "bxgy:2,1",
  "quantity": 3,
  "original_price": 2.5,
  "total": 5,
  "effective_price_per_pack": 1.67,
  "formatted_total": "5.00",
  "formatted_effective_price": "1.67",
  "currency": null,
  "locale": "en"
}
```

## Endpoint reference

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Self-contained documentation page and live comparison demo |
| GET | `/openapi.json` | Complete OpenAPI 3.1 reference |
| GET | `/llms.txt` | Short text reference |
| GET | `/v1/health` | Status and version |
| GET | `/v1/units` | Unit registry; optional `dimension` filter |
| GET | `/v1/parse` | Parse `text` into a pack size and base quantity |
| GET, POST | `/v1/unit-price` | Price one pack or a batch of packs |
| GET, POST | `/v1/compare` | Compare 2–20 offers or a batch of comparisons |
| GET | `/v1/deal` | Calculate a deal for a purchase quantity |
| GET | `/v1/convert` | Convert `value` from one unit to another |
| GET | `/v1/shrink` | Measure a unit-price change and hidden price increase |
| OPTIONS | Every path | CORS preflight; HTTP 204 |

All JSON responses use `application/json; charset=utf-8`. Responses carry `Access-Control-Allow-Origin: *` and `Cache-Control: public, max-age=86400`. Preflight allows GET, POST, OPTIONS and Content-Type. No authentication or cookies are needed. Unsupported methods return 405 with an Allow header. See the [OpenAPI source](src/openapi.ts) for every request and response schema.

## Parameters

Unknown fields and duplicate scalar query parameters are rejected. Repeat only `offer` in a GET comparison. Use `--data-urlencode` with curl for spaces, plus signs or other special characters.

| Endpoint | Input |
| --- | --- |
| All | Optional `pretty=1` indents JSON |
| `/v1/units` | Optional `dimension`: mass, volume, count, length or area |
| `/v1/parse` | Required `text`, up to 200 characters |
| `/v1/unit-price` | Required `price`; `size` OR `quantity` and `unit`, with optional `count`; optional `deal`, `qty` or `min_qty`, `per`, `currency`, `locale` |
| GET `/v1/compare` | Repeated `offer=price@size` (2–20); optional `density`, `per`, `currency`, `locale` |
| POST `/v1/compare` | `offers` array; optional `density`, `per`, `currency`, `locale` |
| `/v1/deal` | Required `price`, `deal`; optional `qty`, `currency`, `locale` |
| `/v1/convert` | Required `value`, `from`, `to`; optional `locale` |
| `/v1/shrink` | Required `old_price`, `old_size`, `new_price`, `new_size`; optional `currency`, `locale` |

### Pack sizes and units

Examples: `500g`, `1.5 L`, `6x330ml`, `2 x 6 x 330 ml`, `12 pack`, `2 lb 4 oz`, `1,5 kg`, `1 1/2 lb`, `24 rolls`, `3 m`, `10 sq ft`. The multiplication sign `×` also works. Fractions must be proper and have a positive denominator. A single comma is a decimal separator, so `1,500 kg` means 1.5 kg. Grouping separators are not supported. Compound sizes support pounds plus ounces only.

The parser's `count` is the product of explicit multipack factors. `12 pack` has count=1, size_per_item=12, unit=item, total_base=12. `6x330ml` has count=6 and size_per_item=330. A purchase `qty` counts full packs of the stated size, independently of this multipack count.

| Dimension | Base | Unit ids |
| --- | --- | --- |
| Mass | g | mg, g, kg, t, oz, lb, st |
| Volume | ml | ml, cl, dl, l, m3, tsp, tbsp, fl_oz_us, fl_oz_uk, cup_us, pint_us, pint_uk, quart_us, quart_uk, gallon_us, gallon_uk |
| Count | item | item, pair, dozen, score, sheet, roll, pod, tablet, capsule, bag, wash |
| Length | m | mm, cm, m, km, in, ft, yd |
| Area | m2 | cm2, m2, in2, ft2, yd2 |

Aliases are case-insensitive. `g`, `gram`, `grams` and `gr` match; `l`, `L`, `liter` and `litre` match. Count aliases include each, ea, pc, pcs, unit and load. The registry provides all accepted aliases, numeric `factor`, exact decimal `factor_exact`, dimension and system.

Ounces and pounds are international avoirdupois. US liquid measures apply to `fl oz`, tsp, tbsp and cup. Pints, quarts and gallons require an explicit US or UK unit. Dry measures, metric cups and Australian tablespoons are not aliases. Shared international mass and length units are tagged `us`; generic count units are tagged `metric`. All counted things are comparable as counts, so callers must choose suitable products. A pair is 2 items, a dozen 12, and a score 20.

### Pricing, formatting and comparison

Mass prices are returned per g, kg and 100 g; volume per ml, litre and 100 ml; count per item; length per m; area per m2. `per` requests any registry unit in the same dimension. The `display`, `per_100` (mass/volume only) and `requested` objects give the price for their stated unit and quantity.

`currency` is an ISO 4217 code supported by Intl. Money inputs must fit that currency's minor digits: JPY has 0 and KWD has 3. Without currency, money has 2 digits and no symbol. Currency codes are case-insensitive. `locale` is a supported BCP 47 tag, default `en`. It affects number formatting; verdict text stays English. All prices in one request use the same currency. There are no exchange rates.

Calculations use exact decimal fractions with BigInt internally. Basket totals round once, half up, to the currency minor unit. Effective price per pack is the settled total divided by the actual purchase quantity. Calculations and rankings use exact values before response rounding.

At the response boundary, percentages round half up to 2 decimal places. Money uses currency minor digits when a currency is given; otherwise per-unit prices use up to 4 decimal places and pack prices and totals use up to 2. All JSON numbers, including conversion results, quantities and numeric unit factors, have at most 10 significant digits. This cap takes priority for very large amounts. Conversion results use significant digits rather than a fixed decimal scale, preserving small values. Insignificant trailing zeros are omitted.

Formatted monetary strings retain the full minor-unit precision of large amounts. The registry keeps complete conversion definitions in `factor_exact` strings. Small positive prices can round to zero, and different offers can have equal rounded prices while retaining different ranks. Do not recalculate rankings or percentages from rounded response values.

Comparisons preserve input order, assign dense ranks (1, 1, 2 for a tie), and list every cheapest offer. Same-price tolerance is an absolute 0.000001 currency units per conventional unit (kg, litre, item, m or m2), scaled to the requested unit so changing `per` cannot change ranks. Each rank is anchored at its smallest price. Top-level savings compare the minimum price with the next rank's cheapest offer; per-offer differences compare against the minimum. `percent_above_cheapest` is null when the cheapest offer is free and the other offer is positive. No division by zero occurs.

Mass and volume may mix only when positive `density` in g/ml is supplied. Volume is converted to grams and the default common unit is kg; `per` must then be a mass unit. Density on a same-dimension comparison is rejected. Count cannot mix with mass or any other dimension.

The shrink endpoint reports percentage changes in pack price, size and unit price. `hidden_price_increase_percentage_points` is the unit-price change minus the pack-price change. It can be negative. The old price must be positive; the new price may be zero.

### Deals

| Deal | Meaning |
| --- | --- |
| `pct:20` | 20% off each pack |
| `off:1.50` | 1.50 off each pack; cannot exceed its price |
| `bxgy:2,1` | Buy 2, get 1 free |
| `multi:3,10` | Each full group of 3 costs 10.00; leftovers use regular price |
| `nth:2,50` | Every second pack is 50% off |

`qty` is the number of packs actually taken home, including free packs. It defaults to 1. `min_qty` is an alias on pricing inputs and comparison offers, not a minimum-spend condition. Do not supply both. Buy/free groups repeat, with paid packs followed by free packs in each group: taking 2 packs in a buy-2-get-1 offer pays for 2; taking 3 still pays for 2. Multi and nth offers apply only to eligible packs in the quantity supplied. One deal per offer, without stacking. Taxes, deposits, shipping and store-specific restrictions are outside scope.

### POST and batches

POST bodies use `Content-Type: application/json`. A single object returns a single result. A top-level array of 1–100 objects returns `{ "results": [...] }`. Each comparison job holds its own 2–20 offers. A batch is atomic: the first failing job returns an error whose field begins with its zero-based index, such as `[2].size`.

```sh
curl "$BASE/v1/compare" -H 'Content-Type: application/json' \
  --data '{"currency":"USD","offers":[{"label":"Single","price":2.5,"size":"500g"},{"label":"Deal","price":2.5,"size":"500g","deal":"bxgy:2,1","min_qty":3}]}'

curl "$BASE/v1/unit-price?currency=USD" -H 'Content-Type: application/json' \
  --data '[{"price":3,"size":"750g"},{"price":4,"quantity":1,"unit":"kg"}]'
```

Offer fields are `label`, `price`, `size` or `quantity`/`unit`/`count`, `deal`, and `qty` or `min_qty`. Labels must be non-empty, unique, and at most 80 characters; defaults are A through T. Shared `currency`, `locale`, `per` and, for comparisons, `density` may be supplied in the query or each job. Do not repeat a query option inside a job. Other GET pricing inputs belong in the POST body.

## Errors

```json
{"error":{"code":"INVALID_INPUT","message":"Expected a positive value no greater than 1000000000.","field":"quantity"}}
```

| Status | Meaning and common codes |
| --- | --- |
| 400 | Invalid or missing input: INVALID_INPUT, UNKNOWN_PARAMETER, UNKNOWN_UNIT, INVALID_SIZE, INVALID_DEAL, INVALID_JSON, INVALID_CONTENT_TYPE, INVALID_REQUEST |
| 404 | NOT_FOUND: unknown route |
| 405 | METHOD_NOT_ALLOWED: unsupported method |
| 413 | BODY_TOO_LARGE: over 102400 bytes |
| 422 | DIMENSION_MISMATCH: incompatible units or offers |

The error field is present when relevant. Raw exceptions are never returned. Error responses include CORS and support `pretty=1`.

## Limits & fair use

- Body: 100 KB (102400 bytes), enforced on actual bytes even without Content-Length.
- URL: 16384 characters. Pack-size text: 200 characters.
- Comparison: 2–20 offers. Batch: 1–100 jobs.
- Money and per-item size: at most 1000000000. Negatives and non-finite values are rejected; sizes are positive. Money permits currency minor digits; quantities permit at most 9 decimal places. Decimal strings use a period and no grouping or exponent, except comma decimals in pack text.
- Multipack count and purchase qty: positive integers up to 1000000. Up to four multipack factors; their product must fit the same limit.
- Buy/free/group/nth deal arguments: positive integers up to 1000. Nth must be at least 2. Discounts: 0–100%, at most 6 decimal places. Amount discounts follow currency precision.
- Density: positive, at most 100000 g/ml, at most 9 decimal places.

There is no application rate quota. Cloudflare free-tier capacity and abuse controls may limit availability. Cache repeat requests, use batches for multiple rows, and avoid unnecessary polling. Checkout rules and final store charges can differ from this comparison.

## Privacy

The application uses no accounts, keys, cookies, tracking or request storage. It processes data in memory. Cloudflare handles network traffic and may retain operational logs under its policies. URLs may appear in browser history or intermediary caches. Use POST to keep custom labels out of URLs and do not submit personal information.

## Data sources & licenses

- Metric definitions: [BIPM SI Brochure](https://www.bipm.org/en/publications/si-brochure).
- International avoirdupois, customary and imperial definitions: [NIST Handbook 44, Appendix C, General Tables of Units of Measurement](https://www.nist.gov/pml/owm/nist-handbook-44-current-edition).
- Currency minor digits and locale formatting: built-in `Intl.NumberFormat`, backed by the runtime's Unicode CLDR data. No remote service is called.
- Count groupings: pair=2, dozen=12, score=20; other generic counts have factor 1.

Unit names and mathematical conversion definitions are factual data. Conversion factors use exact defining relationships, including lb=453.59237 g, US liquid gallon=3785.411784 ml, imperial gallon=4546.09 ml and international inch=0.0254 m. The source code is MIT licensed. Hono and development tooling retain their own licenses.

## Run locally

Use Node 24 or later.

```sh
npm install
npm run dev
npm test
npm run typecheck
```

The development and deployment scripts invoke Wrangler 4 through npx. A first run requires network access to obtain Wrangler if it is not cached. Core calculation tests use the Hono app directly, without a Workers runtime or network access.

## Deploy

```sh
npm run deploy
```

Wrangler needs an authenticated Cloudflare account, network access, and Workers enabled. The checked-in worker name is `unitprice`. Confirm the Workers subdomain assigned to your account and update the base URL and examples if needed. After deploying, check `/v1/health`, `/`, the demo, and an OPTIONS request over HTTPS. This repository does not claim a live deployment until those checks pass.

## Examples

- [Browser](examples/browser.html): open the file, set the API base URL, and compare packs with plain fetch.
- [Node](examples/node.mjs): run `node examples/node.mjs` with Node 24. Override the host with `UNITPRICE_BASE_URL`.
- [Python](examples/python.py): run `python3 examples/python.py`; uses the standard library only and supports the same environment variable.
- [Google Sheets](examples/google-sheets.md): copy a custom Apps Script function and call it from cells.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Report reproducible requests and include a source for new conversion definitions. Repository: [nuttakulsv/unitprice](https://github.com/nuttakulsv/unitprice).

For a public-apis submission, use category **Shopping**, authentication **No**, HTTPS **Yes**, CORS **Yes**, and this description (after confirming the deployment):

> Compare pack prices per kilogram, litre or item, including multipacks and deals

## License

[MIT](LICENSE). Copyright (c) 2026 nuttakulsv.
