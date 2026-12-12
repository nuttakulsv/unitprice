# UnitPrice

Enter the price and size of two or more packs and find out which one is really cheaper.

[**Live demo & docs**](https://unitprice.nuttakul-sv.workers.dev) · [OpenAPI](https://unitprice.nuttakul-sv.workers.dev/openapi.json) · [Changelog](CHANGELOG.md) · [License](LICENSE)

[![CI](https://github.com/nuttakulsv/unitprice/actions/workflows/ci.yml/badge.svg)](https://github.com/nuttakulsv/unitprice/actions/workflows/ci.yml) [![MIT license](https://img.shields.io/badge/license-MIT-0f7b5f.svg)](LICENSE)

![Oats cost $3.00 for 750 g or $3.80 for 1 kg. The GET response shows that pack B is 5% cheaper per kg.](docs/images/hero.svg)

[Why](#why) · [Quick start](#quick-start) · [Endpoints](#endpoint-reference) · [Units](#worldwide-unit-coverage) · [Parameters](#parameters) · [Limits](#limits--fair-use) · [Privacy](#privacy) · [Sources](#data-sources--licenses) · [Run locally](#run-locally) · [Versioning policy](#versioning-and-deprecation)

Base URL:

```sh
BASE='https://unitprice.nuttakul-sv.workers.dev'
```

Use `$BASE` below. For local requests set `BASE='http://localhost:8787'`. No key is required. CORS permits every origin.

**Status** — [GET /v1/health](https://unitprice.nuttakul-sv.workers.dev/v1/health) reports the running version and bypasses caching and rate limiting.

Import into Postman or Insomnia from [/openapi.json](https://unitprice.nuttakul-sv.workers.dev/openapi.json).

## Why

A larger pack is not always cheaper, and shelf labels often use different measures. UnitPrice helps shopping apps, spreadsheets and simple tools compare packs, data plans, energy and subscriptions using comparable units and explicit assumptions.

## Quick start

Find the cheapest way to buy two kilograms. Run the base URL assignment above first.

```sh
curl "$BASE/v1/compare?offer=3@750g&offer=4.50@1.25kg&need=2kg"
```

The same request with JavaScript fetch works in a browser console or Node.

```js
const base = 'https://unitprice.nuttakul-sv.workers.dev';
const response = await fetch(base + '/v1/compare?offer=3@750g&offer=4.50@1.25kg&need=2kg');
const result = await response.json();
if (!response.ok) throw new Error(result.error.message);
console.log(result.cheapest_plan);
```

One pack of each costs 7.50 with no leftover. The following complete response bodies are captured from the app and checked by tests.

### Price a pack in USD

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
  "accounting_precision": 2,
  "accounting_total_exact": "3.00",
  "total_exact": "3.00",
  "effective_price_per_pack_exact": "3",
  "original_price": 3,
  "total": 3,
  "effective_price_per_pack": 3,
  "formatted_total": "$3.00",
  "formatted_effective_price": "$3.00",
  "currency": "USD",
  "locale": "en",
  "price_per_base_exact": "1/250",
  "price_per_base": 0,
  "per_base_unit": "g",
  "display": {
    "unit": "kg",
    "quantity": 1,
    "unit_price_exact": "4",
    "display_precision": 2,
    "price": 4,
    "formatted": "$4.00"
  },
  "per_100": {
    "unit": "g",
    "quantity": 100,
    "unit_price_exact": "2/5",
    "display_precision": 2,
    "price": 0.4,
    "formatted": "$0.40"
  },
  "requested": {
    "unit": "kg",
    "quantity": 1,
    "unit_price_exact": "4",
    "display_precision": 2,
    "price": 4,
    "formatted": "$4.00"
  }
}
```

### Compare two packs

```sh
curl "$BASE/v1/compare?offer=3@750g&offer=3.80@1kg"
```

```json
{
  "dimension": "mass",
  "per": "kg",
  "currency": null,
  "locale": "en",
  "warnings": [],
  "tolerance": 0.000001,
  "same_price": false,
  "exact_tie": false,
  "within_tolerance": false,
  "cheapest": [
    "B"
  ],
  "savings": {
    "per_unit_exact": "1/5",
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
      "accounting_precision": 2,
      "accounting_total_exact": "3.00",
      "total_exact": "3.00",
      "effective_price_per_pack_exact": "3",
      "original_price": 3,
      "total": 3,
      "effective_price_per_pack": 3,
      "formatted_total": "3.00",
      "formatted_effective_price": "3.00",
      "comparable_total_base": 750,
      "comparable_base_unit": "g",
      "unit_price_exact": "4",
      "display_precision": 4,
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
      "accounting_precision": 2,
      "accounting_total_exact": "3.80",
      "total_exact": "3.80",
      "effective_price_per_pack_exact": "19/5",
      "original_price": 3.8,
      "total": 3.8,
      "effective_price_per_pack": 3.8,
      "formatted_total": "3.80",
      "formatted_effective_price": "3.80",
      "comparable_total_base": 1000,
      "comparable_base_unit": "g",
      "unit_price_exact": "19/5",
      "display_precision": 4,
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
  "accounting_precision": 2,
  "accounting_total_exact": "5.00",
  "total_exact": "5.00",
  "effective_price_per_pack_exact": "5/3",
  "original_price": 2.5,
  "total": 5,
  "effective_price_per_pack": 1.67,
  "formatted_total": "5.00",
  "formatted_effective_price": "1.67",
  "currency": null,
  "locale": "en"
}
```

### Taiwan market units and currency

```sh
curl "$BASE/v1/unit-price?price=60&size=2%E6%96%A4&region=TW&currency=TWD&locale=zh-TW"
```

```json
{
  "count": 1,
  "size_per_item": 2,
  "unit": "jin_tw",
  "dimension": "mass",
  "total_base": 1200,
  "base_unit": "g",
  "deal": null,
  "quantity": 1,
  "accounting_precision": 2,
  "accounting_total_exact": "60.00",
  "total_exact": "60.00",
  "effective_price_per_pack_exact": "60",
  "original_price": 60,
  "total": 60,
  "effective_price_per_pack": 60,
  "formatted_total": "$60.00",
  "formatted_effective_price": "$60.00",
  "currency": "TWD",
  "locale": "zh-TW",
  "price_per_base_exact": "1/20",
  "price_per_base": 0.05,
  "per_base_unit": "g",
  "display": {
    "unit": "kg",
    "quantity": 1,
    "unit_price_exact": "50",
    "display_precision": 2,
    "price": 50,
    "formatted": "$50.00"
  },
  "per_100": {
    "unit": "g",
    "quantity": 100,
    "unit_price_exact": "5",
    "display_precision": 2,
    "price": 5,
    "formatted": "$5.00"
  },
  "requested": {
    "unit": "kg",
    "quantity": 1,
    "unit_price_exact": "50",
    "display_precision": 2,
    "price": 50,
    "formatted": "$50.00"
  }
}
```

### Monthly and yearly subscriptions with German formatting

```sh
curl "$BASE/v1/compare?offer=12@1month&offer=120@1year&currency=EUR&locale=de-DE&per=month"
```

```json
{
  "dimension": "time",
  "per": "month",
  "currency": "EUR",
  "locale": "de-DE",
  "warnings": [
    "Time prices use mean Gregorian durations, not calendar billing dates."
  ],
  "tolerance": 0.000001,
  "same_price": false,
  "exact_tie": false,
  "within_tolerance": false,
  "cheapest": [
    "B"
  ],
  "savings": {
    "per_unit_exact": "2",
    "per_unit": 2,
    "percent": 16.67,
    "formatted_per_unit": "2,00 €",
    "compared_with": "A"
  },
  "verdict": "B is 16,67 % cheaper per month than A.",
  "offers": [
    {
      "label": "A",
      "count": 1,
      "size_per_item": 1,
      "unit": "month",
      "dimension": "time",
      "total_base": 730.485,
      "base_unit": "h",
      "deal": null,
      "quantity": 1,
      "accounting_precision": 2,
      "accounting_total_exact": "12.00",
      "total_exact": "12.00",
      "effective_price_per_pack_exact": "12",
      "original_price": 12,
      "total": 12,
      "effective_price_per_pack": 12,
      "formatted_total": "12,00 €",
      "formatted_effective_price": "12,00 €",
      "comparable_total_base": 730.485,
      "comparable_base_unit": "h",
      "unit_price_exact": "12",
      "display_precision": 2,
      "unit_price": 12,
      "formatted_unit_price": "12,00 €",
      "rank": 2,
      "cheapest": false,
      "difference_from_cheapest": 2,
      "percent_above_cheapest": 20
    },
    {
      "label": "B",
      "count": 1,
      "size_per_item": 1,
      "unit": "year",
      "dimension": "time",
      "total_base": 8765.82,
      "base_unit": "h",
      "deal": null,
      "quantity": 1,
      "accounting_precision": 2,
      "accounting_total_exact": "120.00",
      "total_exact": "120.00",
      "effective_price_per_pack_exact": "120",
      "original_price": 120,
      "total": 120,
      "effective_price_per_pack": 120,
      "formatted_total": "120,00 €",
      "formatted_effective_price": "120,00 €",
      "comparable_total_base": 8765.82,
      "comparable_base_unit": "h",
      "unit_price_exact": "10",
      "display_precision": 2,
      "unit_price": 10,
      "formatted_unit_price": "10,00 €",
      "rank": 1,
      "cheapest": true,
      "difference_from_cheapest": 0,
      "percent_above_cheapest": 0
    }
  ]
}
```

## Endpoint reference

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Interactive tool, shareable comparisons and complete reference |
| GET | `/openapi.json` | OpenAPI 3.1 schemas, parameters and real examples |
| GET | `/llms.txt` | Short text reference |
| GET | `/v1/health` | Status and version, exempt from limiting |
| GET | `/v1/units` | Worldwide registry and localized dropdown groups |
| GET | `/v1/currencies` | Every Intl-supported ISO currency, localized name, symbol, minor digits and sample |
| GET | `/v1/locales` | Curated worldwide tags, English/native/requested names, numbering systems and samples |
| GET | `/v1/regions` | Regions with regional units and localized names |
| GET | `/v1/parse` | Pack text, native aliases, multipacks and base quantity |
| GET, POST | `/v1/unit-price` | Price one pack or a batch of packs |
| GET, POST | `/v1/compare` | Rank 2–20 offers or a batch of comparisons |
| GET | `/v1/deal` | Actual purchase quantity with a deal and optional tax |
| GET | `/v1/convert` | Same-dimension conversion |
| GET | `/v1/shrink` | Unit-price change and hidden price increase |
| OPTIONS | Every path | CORS preflight, HTTP 204 |

JSON responses use `application/json; charset=utf-8`. CORS uses `Access-Control-Allow-Origin: *`, including errors. POST, health, preflight, legacy state links and errors use `Cache-Control: no-store`. All calculation GETs use `private, no-store`. The four reference GETs (units, regions, locales and currencies) use `public, max-age=3600, stale-while-revalidate=86400`. Documentation uses `public, max-age=300, stale-while-revalidate=3600`. Public responses include a strong ETag. Send it back in `If-None-Match` to receive 304 with no body for an unchanged representation. Preflight permits GET, POST, OPTIONS, Content-Type and If-None-Match. Unsupported methods return 405 and an Allow header. The [documentation page](https://unitprice.nuttakul-sv.workers.dev) renders its endpoint reference directly from the [OpenAPI object](src/openapi.ts).

## Worldwide unit coverage

Every entry has a stable ASCII id, English name, symbol, aliases, dimension, exact base factor, system, regions, source citation, source URL, convention flag and notes. Empty regions means worldwide. `factor` is a numeric approximation capped at 10 significant digits; `factor_exact` retains the defining decimal or rational such as `400/121`.

| Dimension | Base | Total | Metric | US | Imperial | Troy | Traditional | SI | IEC |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mass | g | 43 | 6 | 6 | 3 | 3 | 25 | 0 | 0 |
| volume | ml | 35 | 12 | 14 | 5 | 0 | 4 | 0 | 0 |
| count | item | 18 | 14 | 0 | 0 | 0 | 4 | 0 | 0 |
| length | m | 14 | 4 | 4 | 0 | 0 | 5 | 1 | 0 |
| area | m2 | 16 | 3 | 5 | 0 | 0 | 7 | 1 | 0 |
| data | B | 9 | 0 | 0 | 0 | 0 | 0 | 5 | 4 |
| energy | Wh | 9 | 0 | 1 | 0 | 0 | 2 | 6 | 0 |
| time | h | 7 | 0 | 0 | 0 | 0 | 0 | 7 | 0 |

The registry has **151 units**. System tags group choices for the API; they do not claim current legal trading status. SI includes decimal-prefix and compatible duration conventions. Traditional and historical definitions remain useful for reading labels.

| Dimension | Coverage |
| --- | --- |
| Mass | Metric, avoirdupois, troy; CN jin/liang/qian; HK/MO catty and tael; Taiwan, Japanese and Korean weights; standard 180-grain tola; Singapore statutory kati/tahil; marked market conventions |
| Volume | Metric; US liquid and dry measures; imperial; legal and regional cooking cups/spoons; Japanese go and sho; Chinese sheng |
| Length | Metric, international inch/foot/yard/mile, nautical mile, CN chi, JP shaku, HK chek, Thai wa and sok |
| Area | Metric, international acre and square mile; tsubo/ping/pyeong, mu, Thai rai/ngan/square wa |
| Count | Individual goods, pair, dozen, baker’s dozen, score, gross, 500-sheet ream, explicitly 30-egg tray |
| Data | B, kB, MB, GB, TB (decimal); KiB, MiB, GiB, TiB (binary) |
| Energy | Wh, kWh, MWh, J, kJ, MJ, thermochemical kcal, International Table BTU, US therm |
| Time | Minute, hour, day, week, mean Gregorian month, quarter and year |

Common aliases include native words in Chinese (simplified/traditional), Japanese, Korean, Thai, Vietnamese, Indonesian/Malay, Hindi, Arabic, Russian, Ukrainian, Spanish, Portuguese, French, German, Italian, Dutch, Polish and Turkish. For example, `克`, `グラム`, `그램`, `กรัม`, `г`, `غرام`, `ग्राम` and `gramos` mean grams; `公斤`, `キロ`, `กก.`, `кг`, `किलो` and `كغ` mean kilograms. Word aliases ignore case and whitespace. The parser normalizes Unicode compatibility characters. Match the case of byte symbols (`B`, `kB`, `MB`, `GiB`), SI energy symbols (`Wh`, `kWh`, `MWh`, `J`, `kJ`, `MJ`), `mg`, `mm` and `ml` (also `mL`). Bits, `mWh`, `mJ`, `Mg` and `ML` are unsupported and return `UNKNOWN_UNIT`.

### Region handling

![A pack labelled 2斤 weighs 1000 g in mainland China and 1200 g in Taiwan. At the prices shown, B wins in mainland China and A in Taiwan.](docs/images/regions.svg)

Use `region=TW` with `size=2斤` to mean 1200 g. The same size is 1000 g in CN and 1209.57964 g in HK/MO. Explicit ids such as `jin_cn`, `jin_tw`, `catty_hk` and `kin_jp` keep their definitions in every region.

| Ambiguous alias | Default | Regional choices |
| --- | --- | --- |
| 斤 / jin | CN, 500 g | TW/JP/KR 600 g; HK/MO 604.78982 g |
| 两 / 兩 / liang | CN, 50 g | TW 37.5 g; HK catty/16; MO separately published statutory decimal |
| catty / tael | HK | CN, TW, MO and SG have separate definitions |
| 钱 / 錢 / qian | CN, 5 g | TW 3.75 g; HK catty/160; MO separately published statutory decimal |
| kin / kan | JP | kin: CN/TW/HK/MO/KR regional weights; kan: JP kan or HK/MO catty |
| kati / tahil | Singapore’s separately published values | Missing MY definitions produce a fallback warning |
| cup | US customary | AU/NZ/CA/ZA metric 250 ml; JP 200 ml; legal US cup uses explicit id `cup_legal_us` |
| pint / quart / gallon / gill | US liquid | GB/IE imperial |
| ton | Metric tonne | US short ton; GB/IE long ton |
| 尺 | CN, 1/3 m | JP 10/33 m; HK 0.371475 m |
| 升 | CN, 1 litre | JP 2401/1331 litres |
| 坪 | JP, 400/121 m2 | TW ping and KR pyeong use the same inherited factor |

A guessed default returns a `warnings` array. If a supplied region has no applicable rule, the default is still reported as a warning. An `ounce` in a volume context means a fluid ounce and warns; plain `oz` is the stable mass id. Generic goods words count items rather than infer the mass or volume of each item. Colloquial ons, Pfund/pond, Thai ขีด and egg trays always warn so the pack label can be checked.

Singapore’s law lists kati=604.8 g and tahil=37.7994 g separately; this API preserves both printed definitions rather than forcing a 16:1 relationship. Macao’s printed tael is also retained separately from the Hong Kong catty/16 definition. Malaysia’s older kati/tahil conversion table explicitly rounds values, and that schedule was deleted; those units are omitted rather than presented as exact. Unqualified seer and maund are omitted because regional meanings vary.

### Time and data conventions

A year is exactly 365.2425 days in the mean Gregorian model; a month is year/12 (730.485 hours) and a quarter year/4. This compares monthly and yearly prices without assuming a start date. It does not infer real billing dates, calendar months or prorating rules. Warnings identify the mean-duration convention.

A decimal GB is 1000000000 bytes; a binary GiB is 1073741824 bytes. Data compares only with data. Energy compares only with energy, with prices shown per kWh by default. Gas volume cannot convert to energy without information outside this API.

## Parameters

Unknown fields and duplicate scalar query parameters are rejected. Repeat only `offer` in GET comparisons. Use `--data-urlencode` for free text; the native example above URL-encodes `2斤`.

| Endpoint | Inputs |
| --- | --- |
| All JSON endpoints | `pretty=1` |
| `/v1/units` | Optional `dimension`, `system`, `region`, `locale`; response retains `units` and adds localized `groups` |
| `/v1/currencies`, `/v1/locales`, `/v1/regions` | Optional `locale` for requested-language display names |
| `/v1/parse` | Required `text`; optional `region`, `locale` |
| `/v1/unit-price` | `price`; `size` OR `quantity`/`unit` with optional `count`; optional `deal`, `qty` or `min_qty`, `per`, `region`, `currency`, `locale`, `numbering_system`, `tax`, `include_tax`, `cash_increment` |
| GET `/v1/compare` | 2–20 repeated `offer=price@size`; optional `need`, `density`, `per`, `region`, formatting and tax options |
| POST `/v1/compare` | `offers`; optional shared `need`, `density`, `per`, `region`, formatting and tax options; each offer may override region and tax |
| `/v1/deal` | `price`, `deal`; optional `qty`, formatting and tax options |
| `/v1/convert` | `value`, `from`, `to`; optional `region`, `locale`, `numbering_system` |
| `/v1/shrink` | `old_price`, `old_size`, `new_price`, `new_size`; optional `region`, formatting and tax options |

Pack examples: `500g`, `1.5 L`, `6x330ml`, `2 x 6 x 330 ml`, `12 pack`, `2 lb 4 oz`, `1,5 kg`, `1 1/2 lb`, `24 rolls`, `10 sq ft`, `2斤`, `10GB`, `1month`. Multipack counts can come first or last. Try `500g x 6`, `6 × 500 ml`, `12-pack 330ml`, `2 packs of 12 × 330 ml`, `2 paquets de 12 × 330 ml`, `2 paquetes de 12 × 330 ml` or `500克 × 6袋`. Fractions must be proper with positive denominators. Compound sizes support pounds plus ounces.

The parser’s `count` multiplies explicit pack factors. `12 pack` has count=1, size_per_item=12 and total_base=12 items. `6x330ml` has count=6 and size_per_item=330. Purchase `qty` counts full packs of that stated size independently of the multipack count.

### Localized numbers

Send prices and sizes as strings to use local notation. The following are equivalent to 1234.56.

| Input | Convention |
| --- | --- |
| `1.234,56` | Dot grouping and decimal comma |
| `1 234,56`, `1 234,56` | Spaces, including narrow and non-breaking spaces |
| `1'234.56`, `1’234.56` | Apostrophe grouping |
| `١٬٢٣٤٫٥٦`, `۱٬۲۳۴٫۵۶` | Arabic-Indic or Persian digits |
| `१२३४.५६`, `১২৩৪.৫৬`, `๑๒๓๔.๕๖`, `１２３４．５６` | Devanagari, Bengali, Thai or full-width digits |

Indian grouping such as `1,00,000.50` means 100000.50. A single comma or dot followed by three digits can be ambiguous. When the separator is the locale’s grouping mark, `1,234` in English means 1234. In German it means 1.234. Without a locale the default is English and a warning lists both readings. Use explicit locale or JSON numbers to avoid ambiguity. Currency precision still applies. Tax, density and deal arguments use plain decimals.

The response reports the number locale in `locale`. Lookup removes unsupported subtags, then falls back to `en`. A differing original tag appears in `locale_requested`. A malformed tag returns 400.

### How much to buy

![For 2 kg of oats, one pack of each size costs 7,50 € instead of 9,00 € for either size alone.](docs/images/how-it-works.svg)

Add `need=2kg` to GET or POST comparisons, or use any compatible size. Each offer reports `packs_needed`, `total_cost`, `total_cost_exact`, `formatted_total_cost`, `leftover` and `leftover_unit` for buying that offer alone. The top-level `cheapest_plan` includes these totals and a `purchases` list of labels, pack counts and costs. Leftovers use the requested need unit. A mass and volume comparison can use either with the supplied density.

The planner buys whole packs. It prices each selected offer at the actual count, including deals, tax and optional cash rounding per offer. A larger bundle can cost less. The planner minimizes total cost, then leftover, then pack count. Equal solutions keep the first encountered. The usual `qty` or `min_qty` controls the separate unit-price ranking. It does not constrain the plan.

The search keeps the least expensive way to reach each exact quantity after each offer. It accepts up to 128 summed ceiling counts (divide the target by each pack size and round each up) and 6000 candidate transitions across the request. A promotion can add a final complete bundle. When either limit is exceeded, the API returns 422 `WORK_LIMIT_EXCEEDED` without an approximate recommendation.

### Pricing, formatting and comparison

Prices are shown per kg and 100 g, litre and 100 ml, item, m, m2, GB, kWh or mean month. `per` accepts any id or regional alias in the same dimension. Mixed mass/volume requires positive `density` in g/ml; volume then becomes mass and the common unit defaults to kg. Other mixed dimensions return 422. Density on a same-dimension comparison is rejected.

Currency codes and minor digits come from Intl. JPY has 0 digits, KWD 3; money defaults to 2 without a currency. All offers share one currency; there are no exchange rates. `locale` is BCP 47, default `en`. `numbering_system` overrides the locale’s numbering system; `-u-nu-` extensions also work. Try `ar-EG-u-nu-arab`, `hi-IN-u-nu-deva`, `th-TH-u-nu-thai`, `bn-BD-u-nu-beng`, `fa-IR-u-nu-arabext` or `zh-CN-u-nu-hanidec`. Verdict text stays English, with localized numbers.

Calculations use exact decimal and rational fractions with BigInt. Each basket rounds half up after deals and tax to currency minor digits. Effective price per pack is the settled total divided by the actual purchase quantity. At the response boundary percentages round to 2 decimals; money uses currency minor digits, or 4 decimals per unit and 2 per pack without currency. All JSON numbers have at most 10 significant digits; this cap takes priority for very large amounts. Exact factor strings and full formatted monetary strings remain available. Small positive numeric prices may round to zero. Formatted rates use extra digits for sub-minor prices. `display_precision` is the maximum number of decimal places used. For USD 1 per 1000 items the formatted price is $0.001 and `unit_price_exact` is `"1/1000"`. Rates and effective prices with the `_exact` suffix are strings containing an integer or reduced fraction. Rankings and percentages always use exact internal values.

Comparisons preserve input order, assign dense ranks, and list every cheapest offer. Tie tolerance is 0.000001 currency units per conventional unit, scaled to the requested unit so changing `per` cannot change ranks. Each rank uses its smallest price as an anchor. Free offers never tie with paid offers. `exact_tie` means all rates are identical. `within_tolerance` and the legacy `same_price` mean all offers share rank one. Top-level savings compare the minimum against the next rank; per-offer differences compare against the minimum. `percent_above_cheapest` is null for a positive price above a free offer. Equal rounded prices can retain different ranks.

The shrink endpoint reports percentage changes in price, size and unit price. Hidden increase is unit-price change minus pack-price change, in percentage points, and may be negative. The settled old price must be positive; new price may be zero.

### Tax

`tax` is an explicit percentage on before-tax prices, from 0 to 100 with up to 6 decimal places. Tax is applied after the deal and before final basket settlement. `include_tax` defaults to true; false keeps before-tax prices. Shared comparison tax can be overridden per offer. No tax rate is inferred from region or currency. `tax_percent_exact` preserves the supplied rate as decimal text, even if the percentage field rounds.

### Accounting and optional cash rounding

All pricing operations accept `cash_increment` at the job level. Supply a positive decimal in major currency units with at most the currency’s minor digits, such as `0.05` for a five-cent step. The default leaves the accounting total unchanged. With a step, round the accounting total to the nearest multiple, half up, once per basket. A 1.03 total becomes 1.05. Shrinkflation uses one basket per pack. Unit prices, savings and changes use the payable totals.

`accounting_precision` gives the minor digits. `accounting_total_exact` and `total_exact` are decimal strings before and after cash rounding. When requested, `cash_increment` and the signed `cash_adjustment_exact` explain the difference. Shrinkflation returns these fields in `old_basket` and `new_basket`.

### Deals

| Expression | Meaning |
| --- | --- |
| `pct:20` | 20% off each pack |
| `off:1.50` | 1.50 off each pack, up to its original price |
| `bxgy:2,1` | Buy 2, get 1 free |
| `multi:3,10` | Full groups of 3 cost 10; leftovers use regular price |
| `nth:2,50` | Every second pack is 50% off |

`qty` is the actual packs taken home, including free packs, default 1. `min_qty` is an alias, not a minimum-spend rule; do not provide both. Buy/free groups repeat with paid packs followed by free packs. One deal per offer, no stacking. Taxes are explicit; shipping, deposits and product facts are outside scope.

### POST and batches

POST bodies use `Content-Type: application/json`. One object returns one result. An array of 1–12 price jobs or 1–10 comparison jobs returns `{ "results": [...] }`. Each comparison requires 2–20 offers, with at most 20 offers across the entire request. Larger batches return 422 before pricing. A batch is atomic: the first invalid job returns an indexed field such as `[2].size`. It counts as one rate-limited request.

```sh
curl "$BASE/v1/compare" -H 'Content-Type: application/json' \
  --data '{"currency":"CNY","region":"CN","offers":[{"label":"Bag","price":40,"quantity":5,"unit":"kg"},{"label":"Market","price":9,"size":"2斤"}]}'

curl "$BASE/v1/unit-price?currency=USD" -H 'Content-Type: application/json' \
  --data '[{"price":3,"size":"750g"},{"price":4,"quantity":1,"unit":"kg"}]'
```

Offer fields: optional unique label (up to 80 characters), price, size or quantity/unit/count, deal, qty/min_qty, region, tax and include_tax. In a POST comparison, `unit` may override the unit in size text; the numeric quantity is reinterpreted in the override unit, and a changed definition returns a warning. Bare size strings such as `"500"`, `"1.5"` or `"6x330"` require a unit. Other pricing endpoints keep the original mutually exclusive size/quantity/unit/count rule.

Shared currency, locale, numbering_system, per, region, tax, include_tax, cash_increment and, for comparisons, density and need may be in the query or each job. Do not repeat a query option inside a job.

## Errors

The response for `GET /v1/unit-price?price=1&quantity=0&unit=g` illustrates the error format.

```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Expected a positive value no greater than 1000000000.",
    "field": "quantity",
    "pointer": "quantity",
    "docs": "https://unitprice.nuttakul-sv.workers.dev/#errors"
  }
}
```

| Status | Meaning |
| --- | --- |
| 400 | Malformed input, missing parameters, invalid JSON or malformed locale |
| 404 | NOT_FOUND |
| 405 | METHOD_NOT_ALLOWED, with Allow header |
| 413 | BODY_TOO_LARGE or URL length limit |
| 415 | INVALID_CONTENT_TYPE. Send application/json. |
| 422 | Invalid values, UNKNOWN_UNIT, DIMENSION_MISMATCH or WORK_LIMIT_EXCEEDED. Split oversized batches. |
| 429 | RATE_LIMITED. Wait for the Retry-After interval of 60 seconds. |
| 500 | INTERNAL_ERROR. Retry later with backoff. |

Every error contains `code`, `message`, `field`, `pointer` and `docs`. A pointer is a GET parameter name or a POST JSON Pointer such as `/0/offers/1/price`. An empty pointer identifies the whole JSON document. Unavailable fields and pointers are null. Errors support CORS and `pretty=1`. The [versioning policy](#versioning-and-deprecation) covers future changes.

## Limits & fair use

| Resource | Limit |
| --- | --- |
| Request body | 102400 bytes |
| URL and pack text | 16384 URL characters, 200 characters per size |
| Comparison | 2–20 offers, or 2–10 on the page |
| Atomic POST batch | 12 price jobs or 10 comparisons, 20 offers total |
| Need search | 128 summed ceiling counts and 6000 candidate transitions per request |
| Prices and sizes | Up to 1000000000, 32 characters per number. Quantities allow 9 decimal places. Money uses currency minor digits or 2 by default. |
| Counts | Positive integers up to 1000000. At most four multipack factors, product up to 1000000. |
| Deal groups | 1–1000, nth at least 2 |
| Tax and discount percentages | 0–100, up to 6 decimal places |
| Density | Positive up to 100000 g/ml, up to 9 decimal places |
| Rate | 120 requests per minute per IP in each Cloudflare location |

120 requests per minute per IP address, counted separately in each Cloudflare location; over the limit you get 429 with Retry-After. GET /v1/health and OPTIONS preflight are exempt. Limited responses include Retry-After: 60 and Cache-Control: no-store. Each request counts once, including a batch. Limiting is best effort and requests remain available if the counter service fails. Cloudflare free-plan capacity and abuse controls can also limit availability. Reuse public reference data and avoid unnecessary polling. Checkout terms and final charges can differ.

## Privacy

The application processes requests in memory. It does not write submitted data or IP addresses to an application database or application logs. Your IP address is used for short-lived rate limiting. Cloudflare, our infrastructure provider, may process network and request metadata under its own privacy and security policies. Avoid including sensitive information in URLs.

The page uses no accounts, cookies or tracking. Comparison requests use POST. Shrinkflation uses GET, so its API URL includes prices and sizes. Form edits never update the page URL. **Copy share link** asks before copying labels, prices and settings into a URL fragment (8192 characters maximum for the link). Anyone with the link can read it. Fragments can remain in clipboard and browser history. They stay in the browser when the page loads. Legacy `?state=` links send values to the host. The page removes incoming state from the address bar and waits for Calculate before submitting.

## Data sources & licenses

Every registry entry includes its own citation and source URL. Main sources:

- [BIPM SI Brochure](https://www.bipm.org/en/publications/si-brochure): metric relationships and accepted units.
- [NIST Handbook 44, Appendix C](https://www.nist.gov/pml/owm/nist-handbook-44-current-edition): avoirdupois, troy, US customary and imperial definitions.
- [NIST SP 811](https://www.nist.gov/pml/special-publication-811): energy relationships; thermochemical kcal, IT BTU and US therm are distinguished.
- [IEC binary prefixes, published by NIST](https://physics.nist.gov/cuu/Units/binary.html): decimal and binary data sizes.
- [Hong Kong Cap. 68](https://www.elegislation.gov.hk/hk/cap68), [official weight conversion appendix](https://www.legco.gov.hk/yr16-17/english/bc/bc56/papers/bc5620171121cb2-297-2-e.pdf), and [Macao Law 14/92/M, Annex III](https://bo.dsaj.gov.mo/bo/i/2025/01/lei26.asp?printer=1).
- PRC published [market-unit tables](https://tzsz.zjtz.gov.cn/art/2019/1/16/art_1229206646_54282587.html) and [government gazetteer definitions](https://dfz.nanjing.gov.cn/ztzl/njzj/szcs/200806/P020210517632688887488.pdf).
- [Taiwan BSMI rules §4.8](https://www.bsmi.gov.tw/wSite/public/Data/f1661412782972.PDF), [Japan’s historical Measurement Law Enforcement Law](https://jahis.law.nagoya-u.ac.jp/lawdb/l/326a0208en), and [Korean published weight conversion table](https://www.law.go.kr/LSW/flDownload.do?flSeq=171119123).
- [Singapore Third Schedule](https://sso.agc.gov.sg/Act/WMA1975?ProvIds=Sc3-) and [Maharashtra Gazetteer’s standard 180-grain tola](https://www.gazetteers.maharashtra.gov.in/cultural.maharashtra.gov.in/english/gazetteer/SATARA/bank_wt_measures.html).
- [Thailand’s Weights and Measures Act](https://law.dit.go.th/Upload/Document/ba5908b5-f8bb-4cdb-bca2-ab86db47930f.pdf) and [published khit conversion](https://www.opsmoac.go.th/chiangmai-manual-files-462891791799).
- [21 CFR 101.9](https://www.ecfr.gov/current/title-21/section-101.9), [Australian household measures](https://www.hgsa.org.au/common/Uploaded%20files/pdfs/asiem%20dietary%20handbooks/PKU%20Counting%20Resource%202021.pdf), and [published Japanese cooking measures](https://recipe.yamazakipan.co.jp/welcome/cooking_rules.html).
- [UCUM](https://ucum.org/ucum): mean Gregorian duration definitions. The mathematical relationships are implemented independently.
- Named counts and explicitly marked packaging/market conventions: [ISO 22414 ream definition](https://www.iso.org/standard/36216.html), [Thai Ministry of Commerce’s 30-egg trays](https://surin.moc.go.th/th/content/category/detail/id/161/iid/183038), [Duden Pfund](https://www.duden.de/rechtschreibung/Pfund), [KBBI ons](https://kbbi.kemendikdasmen.go.id/entri/ons), and ordinary named counts.

Unit names and mathematical definitions are factual data. Source publications retain their own licenses. The code is MIT licensed. Currency names, minor digits and locale formatting use built-in Intl/Unicode CLDR data; no external formatting or exchange-rate service is called. Inclusion of a historical unit does not claim that it is lawful for current trading use.

## Run locally

Use Node 24 or later. The illustration test uses the Python 3 standard library to check SVG files as XML.

```sh
npm install
npm run dev
npm test
npm run typecheck
```

The dev/deploy scripts invoke Wrangler 4 through npx; the first uncached run needs network access. Tests call the Hono app directly without a Workers runtime or network. No new runtime packages are needed.

Refresh response examples and page security hashes after changing the API or inline page assets. Locale-dependent OpenAPI examples use the active runtime because supported formats can differ between Node and Workers.

```sh
node scripts/refresh-examples.mjs
npx tsc --noEmit
npx vitest run --maxWorkers=4
```

### Performance checks

Run `node scripts/bench.mjs` on Node 24. It exercises every route in process, including maximum batches, 102400-byte bodies, large fractions, a mixed purchase search, 128 pack quantities, rotating locales and indented responses. It reports first and warm thread CPU times, response bytes and process peak memory. Node figures include harness overhead and cannot establish production Worker CPU time. Check deployed CPU percentiles and errors after each release.

With Wrangler 4 and workerd already installed, the same workloads run against the bundle without listening on a port or deploying. The local runtime reports elapsed milliseconds, including garbage collection and scheduling. A dry run also prints bundle size.

```sh
wrangler deploy --dry-run --outdir .wrangler/check
workerd test scripts/workerd.capnp
```

## Deploy

```sh
npm run deploy
```

Wrangler needs an authenticated Cloudflare account and network access. The worker name is unitprice. The checked-in RATE_LIMITER binding uses namespace `1101`, limit 120 and period 60. After deploying, verify health, the page, native-unit and subscription requests, and CORS over HTTPS. Check the Workers subdomain if deploying from a different account.

Run `node scripts/check-release.mjs --local` for an offline release check. After publishing the source and deploying, `node scripts/check-release.mjs` checks anonymous access, version consistency, documented requests, errors and CORS against the public URLs. It does not exhaust the rate limit. Tests cover 429 with a fake binding.

## Examples

- [Browser](examples/browser.html): plain fetch and a configurable base URL.
- [Node](examples/node.mjs): `node examples/node.mjs`, with optional `UNITPRICE_BASE_URL`.
- [Python](examples/python.py): `python3 examples/python.py`; urllib only, same environment variable.
- [Google Sheets](examples/google-sheets.md): Apps Script function for cells and advice for batches.

## Versioning and deprecation

Within `/v1` we may add optional fields and endpoints. Ignore unfamiliar response fields. We document calculation corrections, unit definition changes and migration steps in the changelog. The API release number identifies the shipped registry and calculation rules. Breaking contracts use a new major path such as `/v2`.

We will give at least 90 days’ notice before retiring an endpoint. The changelog and affected responses will announce the migration with `Deprecation`, `Sunset` and a `Link` to the migration guide.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). New unit definitions need a source, an exact factor and tests. Alias collisions need an explicit regional rule. Security reports belong in [private advisories](SECURITY.md).

For a public-apis submission: category **Shopping**, authentication **No**, HTTPS **Yes**, CORS **Yes**. Suggested description:

> Compare pack prices per kilogram, litre or item, including multipacks and deals

More free APIs by nuttakulsv: [FairBill](https://fairbill.nuttakul-sv.workers.dev), [DateClear](https://dateclear.nuttakul-sv.workers.dev), [ShelfDays](https://shelfdays.nuttakul-sv.workers.dev).

## License

[MIT](LICENSE). Copyright (c) 2026 nuttakulsv.
