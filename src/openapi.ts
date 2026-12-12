const priceExample = {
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
};

const compareExample = {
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
};

const dealExample = {
  "deal": "bxgy:2,1",
  "quantity": 3,
  "original_price": 2.5,
  "total": 5,
  "effective_price_per_pack": 1.67,
  "formatted_total": "5.00",
  "formatted_effective_price": "1.67",
  "currency": null,
  "locale": "en"
};

const unitsExample = {
  "base_units": {
    "mass": "g",
    "volume": "ml",
    "count": "item",
    "length": "m",
    "area": "m2"
  },
  "units": [
    {
      "id": "mg",
      "dimension": "mass",
      "factor": 0.001,
      "aliases": [
        "milligram",
        "milligrams"
      ],
      "system": "metric",
      "factor_exact": "0.001"
    },
    {
      "id": "g",
      "dimension": "mass",
      "factor": 1,
      "aliases": [
        "gram",
        "grams",
        "gr"
      ],
      "system": "metric",
      "factor_exact": "1"
    },
    {
      "id": "kg",
      "dimension": "mass",
      "factor": 1000,
      "aliases": [
        "kilogram",
        "kilograms",
        "kilo",
        "kilos"
      ],
      "system": "metric",
      "factor_exact": "1000"
    },
    {
      "id": "t",
      "dimension": "mass",
      "factor": 1000000,
      "aliases": [
        "tonne",
        "tonnes",
        "metric ton",
        "metric tons"
      ],
      "system": "metric",
      "factor_exact": "1000000"
    },
    {
      "id": "oz",
      "dimension": "mass",
      "factor": 28.34952313,
      "aliases": [
        "ounce",
        "ounces"
      ],
      "system": "us",
      "factor_exact": "28.349523125"
    },
    {
      "id": "lb",
      "dimension": "mass",
      "factor": 453.59237,
      "aliases": [
        "lbs",
        "pound",
        "pounds"
      ],
      "system": "us",
      "factor_exact": "453.59237"
    },
    {
      "id": "st",
      "dimension": "mass",
      "factor": 6350.29318,
      "aliases": [
        "stone",
        "stones"
      ],
      "system": "imperial",
      "factor_exact": "6350.29318"
    }
  ]
};

const convertExample = {
  "value": 2,
  "from": "lb",
  "to": "kg",
  "result": 0.90718474,
  "dimension": "mass",
  "locale": "en",
  "formatted": "0.90718474"
};

const shrinkExample = {
  "per": "kg",
  "currency": null,
  "locale": "en",
  "old_unit_price": 6,
  "new_unit_price": 6.6667,
  "formatted_old_unit_price": "6.00",
  "formatted_new_unit_price": "6.6667",
  "unit_price_change_percent": 11.11,
  "pack_price_change_percent": 0,
  "size_change_percent": -10,
  "hidden_price_increase_percentage_points": 11.11,
  "verdict": "The unit price increased by 11.11% per kg."
};

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const text = { type: "string" };
const number = { type: "number", description: "Response number rounded half up to at most 10 significant digits." };
const nonnegative = { ...number, minimum: 0 };
const percentNumber = { ...number, description: "Percentage rounded half up to 2 decimal places, with at most 10 significant digits." };
const unitPriceNumber = { ...nonnegative, description: "Per-unit price rounded half up to currency minor digits when currency is given, otherwise up to 4 decimals. At most 10 significant digits." };
const packPriceNumber = { ...nonnegative, description: "Pack price or total rounded half up to currency minor digits, or 2 decimals without currency. At most 10 significant digits; formatted strings retain full monetary precision." };
const integer = { type: "integer", minimum: 1, maximum: 1_000_000 };
const nullableNumber = { type: ["number", "null"] };
const nullableText = { type: ["string", "null"] };
const dimension = { type: "string", enum: ["mass", "volume", "count", "length", "area"] };
const decimal = { oneOf: [{ type: "string", pattern: "^\\d+(\\.\\d+)?$", maxLength: 32 }, { type: "number", minimum: 0, maximum: 1_000_000_000 }], description: "Ordinary non-negative decimal, no exponent or grouping. At most 9 decimal places; money uses currency minor digits (2 without currency)." };
const positiveDecimal = { ...decimal, oneOf: [decimal.oneOf[0], { type: "number", exclusiveMinimum: 0, maximum: 1_000_000_000 }], description: "Positive ordinary decimal, up to 1000000000, at most 9 decimal places. Numeric strings also must be positive." };
const densitySchema = { ...positiveDecimal, oneOf: [decimal.oneOf[0], { type: "number", exclusiveMinimum: 0, maximum: 100_000 }], description: "Positive decimal up to 100000 g/ml, at most 9 decimal places. Numeric strings follow the same bounds." };
const object = (properties: Record<string, unknown>, required = Object.keys(properties)) => ({ type: "object", properties, required, additionalProperties: false });
const array = (items: unknown) => ({ type: "array", items });
const param = (name: string, description: string, schema: unknown = text, required = false, example?: unknown) => ({ name, in: "query", description, required, schema, ...(example === undefined ? {} : { example }) });
const pretty = param("pretty", "Set to 1 to indent JSON.", { type: "string", enum: ["1"] });
const locale = param("locale", "Supported BCP 47 locale for number formatting. English verdict text remains English.", { type: "string", default: "en", maxLength: 80 }, false, "de-DE");
const currency = param("currency", "ISO 4217 code supported by Intl. No currency conversion. Without currency, money inputs and pack amounts use 2 decimals, and per-unit prices use up to 4, without a symbol.", { type: "string", minLength: 3, maxLength: 3 }, false, "USD");
const per = param("per", "Any registry unit in the comparison dimension. With density, use a mass unit.", text, false, "lb");
const density = param("density", "Positive density in g/ml, up to 100000; required only for mixed mass/volume comparisons.", densitySchema);
const deal = param("deal", "pct:20; off:1.50 per pack; bxgy:2,1; multi:3,10; nth:2,50. Bundles repeat; incomplete bundles pay the regular pack price. qty includes free packs.", text, false, "bxgy:2,1");
const priceParams = [
  param("price", "Price per pack; at most currency minor digits and 1000000000.", decimal, true, "3"),
  param("size", "Pack size text. Use this OR quantity/unit/count.", { type: "string", maxLength: 200 }, false, "750g"),
  param("quantity", "Positive size per item, up to 1000000000, at most 9 decimals. Required with unit when size is absent.", positiveDecimal),
  param("unit", "Unit id or alias. Required with quantity when size is absent."),
  param("count", "Multipack count, only with quantity/unit.", integer),
  deal, param("qty", "Packs actually taken home, including free ones. Default 1.", integer),
  param("min_qty", "Alias of qty; do not provide both.", integer), currency, locale, per,
];

const errorResponses = {
  "400": { description: "Invalid, missing, duplicated, unknown or malformed input.", content: { "application/json": { schema: ref("Error"), example: { error: { code: "INVALID_INPUT", message: "Expected a positive value no greater than 1000000000.", field: "quantity" } } } } },
  "404": { description: "Unknown route.", content: { "application/json": { schema: ref("Error") } } },
  "405": { description: "Unsupported method. Allow lists supported methods.", headers: { Allow: { schema: text } }, content: { "application/json": { schema: ref("Error") } } },
  "413": { description: "Body exceeds 102400 bytes, including streamed bodies.", content: { "application/json": { schema: ref("Error") } } },
  "422": { description: "Incompatible dimensions.", content: { "application/json": { schema: ref("Error") } } },
};
const commonHeaders = {
  "Access-Control-Allow-Origin": { schema: { type: "string", const: "*" } },
  "Cache-Control": { schema: { type: "string", const: "public, max-age=86400" } },
};
function get(summary: string, schema: unknown, parameters: unknown[] = [], example?: unknown, media = "application/json") {
  return { summary, parameters: [...parameters, pretty], responses: { "200": { description: "Success.", headers: commonHeaders, content: { [media]: { schema, ...(example === undefined ? {} : { example }) } } }, ...errorResponses } };
}
const preflight = { summary: "CORS preflight", responses: { "204": { description: "Allows GET, POST and OPTIONS, and the Content-Type header.", headers: commonHeaders } } };
const formatProperties = { currency: { type: "string", minLength: 3, maxLength: 3 }, locale: { type: "string", maxLength: 80 }, per: text };
const priceProperties = { price: decimal, size: { type: "string", minLength: 1, maxLength: 200 }, quantity: positiveDecimal, unit: text, count: integer, deal: { type: "string", maxLength: 80 }, qty: integer, min_qty: integer, ...formatProperties };
const packProperties = { count: integer, size_per_item: number, unit: text, dimension, total_base: number, base_unit: text };
const dealProperties = { deal: nullableText, quantity: integer, original_price: packPriceNumber, total: packPriceNumber, effective_price_per_pack: packPriceNumber, formatted_total: text, formatted_effective_price: text };
const batchRequest = (schema: string) => ({ oneOf: [ref(schema), { type: "array", minItems: 1, maxItems: 100, items: ref(schema) }] });
function post(summary: string, request: string, response: string, parameters: unknown[]) {
  return {
    ...get(summary, { oneOf: [ref(response), object({ results: { type: "array", minItems: 1, maxItems: 100, items: ref(response) } })] }, parameters),
    description: "Accepts a single object or a top-level array of 1–100 jobs. A batch is atomic: the first invalid job returns an error with its array index in field. Shared query options apply to every job; do not repeat those options in a body job.",
    requestBody: { required: true, content: { "application/json": { schema: batchRequest(request), examples: request === "PriceInput" ? { single: { value: { price: 3, size: "750g" } }, batch: { value: [{ price: 3, size: "750g" }, { price: 4, size: "1kg" }] } } : { single: { value: { offers: [{ label: "A", price: 3, size: "750g" }, { label: "B", price: 4, size: "1kg" }] } } } } } },
  };
}

export const openapi = {
  openapi: "3.1.0",
  info: {
    title: "UnitPrice", version: "1.0.0",
    description: "Enter the price and size of two or more packs and find out which one is really cheaper. Free, stateless, no key, CORS on every response. Exact decimal fractions internally; calculations and rankings stay exact before response rounding. Percentages round half up to 2 decimal places. Money uses currency minor digits, or up to 4 decimals per unit and 2 per pack without currency. All JSON numbers, including conversion results, quantities and unit factors, have at most 10 significant digits; this cap takes priority for very large amounts. factor_exact strings keep full conversion definitions and formatted money retains full minor-unit precision. Small positive prices can round to zero and equal rounded prices can have different ranks. Basket totals settle once, half up, to currency minor units. No exchange rates. All inputs reject unknown fields and repeated scalar query parameters. URLs are limited to 16384 characters; bodies to 102400 bytes. No application rate quota; hosting limits apply.",
    license: { name: "MIT", identifier: "MIT" },
    contact: { url: "https://github.com/nuttakulsv/unitprice" },
  },
  servers: [{ url: "/", description: "Current host" }],
  security: [],
  paths: {
    "/": { get: get("Documentation and interactive demo", text, [], undefined, "text/html"), options: preflight },
    "/openapi.json": { get: get("OpenAPI 3.1 reference", { type: "object", additionalProperties: true }), options: preflight },
    "/llms.txt": { get: get("Plain text API reference", text, [], undefined, "text/plain"), options: preflight },
    "/v1/health": { get: get("Health and version", object({ status: { type: "string", const: "ok" }, version: { type: "string", const: "1.0.0" } }), [], { status: "ok", version: "1.0.0" }), options: preflight },
    "/v1/units": { get: get("List units and exact factors to g, ml, item, m or m2", ref("Registry"), [param("dimension", "Filter to one dimension.", dimension)], unitsExample), options: preflight },
    "/v1/parse": { get: get("Parse a pack size", ref("Pack"), [param("text", "Examples: 500g, 1.5 L, 6x330ml, 2 x 6 x 330ml, 12 pack, 2 lb 4 oz, 1,5 kg, 1 1/2 lb, 24 rolls, 3 m, 10 sq ft. Commas are decimal separators; bare pint/quart/gallon are rejected. Four multipack factors maximum; their product must be at most 1000000. Fractional amounts are positive proper fractions, optionally with a whole part.", { type: "string", maxLength: 200 }, true, "6 x 330ml")], { count: 6, size_per_item: 330, unit: "ml", dimension: "volume", total_base: 1980, base_unit: "ml" }), options: preflight },
    "/v1/unit-price": {
      get: get("Calculate unit prices and purchase totals", ref("PriceResult"), priceParams, priceExample),
      post: post("Price one pack or a batch of packs", "PriceInput", "PriceResult", [currency, locale, per]), options: preflight,
    },
    "/v1/compare": {
      get: get("Compare 2–20 offers", ref("Comparison"), [param("offer", "Repeat this parameter 2–20 times as price@size. Labels default to A, B, C. Use POST for deals and custom labels.", { type: "array", minItems: 2, maxItems: 20, items: text }, true, ["3@750g", "3.80@1kg"]), density, per, currency, locale], compareExample),
      post: post("Compare offers or a batch of comparisons", "CompareInput", "Comparison", [currency, locale, per, density]), options: preflight,
    },
    "/v1/deal": { get: get("Calculate an actual purchase with a deal", ref("DealResult"), [priceParams[0], { ...deal, required: true }, param("qty", "Packs taken home, including free packs. Default 1. Discounts apply only to the actual quantity.", integer), currency, locale], dealExample), options: preflight },
    "/v1/convert": { get: get("Convert within one dimension", ref("Conversion"), [param("value", "Non-negative amount up to 1000000000, at most 9 decimals.", decimal, true, "2"), param("from", "Source unit id or alias.", text, true, "lb"), param("to", "Destination unit id or alias.", text, true, "kg"), locale], convertExample), options: preflight },
    "/v1/shrink": { get: get("Calculate unit-price and hidden price changes", ref("Shrink"), [param("old_price", "Positive previous pack price.", positiveDecimal, true, "3"), param("old_size", "Previous pack size.", text, true, "500g"), param("new_price", "Non-negative current pack price.", decimal, true, "3"), param("new_size", "Current pack size in the same dimension.", text, true, "450g"), currency, locale], shrinkExample), options: preflight },
  },
  components: {
    schemas: {
      Error: object({ error: object({ code: { type: "string", pattern: "^[A-Z][A-Z_]+$", examples: ["INVALID_INPUT", "UNKNOWN_PARAMETER", "UNKNOWN_UNIT", "INVALID_SIZE", "INVALID_DEAL", "INVALID_JSON", "INVALID_CONTENT_TYPE", "DIMENSION_MISMATCH", "BODY_TOO_LARGE", "METHOD_NOT_ALLOWED", "NOT_FOUND", "INVALID_REQUEST"] }, message: text, field: text }, ["code", "message"]) }),
      Pack: object(packProperties),
      Registry: object({ base_units: object({ mass: text, volume: text, count: text, length: text, area: text }), units: array(object({ id: text, aliases: array(text), dimension, factor: number, factor_exact: { type: "string", description: "Exact decimal conversion factor. factor is rounded to at most 10 significant digits." }, system: { type: "string", enum: ["metric", "us", "imperial"], description: "Shared international mass/length units are tagged us; generic count units are tagged metric. US volume means liquid measure. fl oz, tsp, tbsp and cup default to US." } })) }),
      Rate: object({ unit: text, quantity: number, price: unitPriceNumber, formatted: text }),
      PriceInput: { ...object(priceProperties, ["price"]), oneOf: [{ required: ["size"], not: { anyOf: [{ required: ["quantity"] }, { required: ["unit"] }, { required: ["count"] }] } }, { required: ["quantity", "unit"], not: { required: ["size"] } }], not: { required: ["qty", "min_qty"] } },
      PriceResult: object({ ...packProperties, ...dealProperties, currency: nullableText, locale: text, price_per_base: unitPriceNumber, per_base_unit: text, display: ref("Rate"), per_100: ref("Rate"), requested: ref("Rate") }, [...Object.keys(packProperties), ...Object.keys(dealProperties), "currency", "locale", "price_per_base", "per_base_unit", "display", "requested"]),
      DealResult: object({ ...dealProperties, currency: nullableText, locale: text }),
      OfferInput: { ...object({ label: { type: "string", minLength: 1, maxLength: 80 }, ...Object.fromEntries(Object.entries(priceProperties).filter(([key]) => !["currency", "locale", "per"].includes(key))) }, ["price"]), oneOf: [{ required: ["size"], not: { anyOf: [{ required: ["quantity"] }, { required: ["unit"] }, { required: ["count"] }] } }, { required: ["quantity", "unit"], not: { required: ["size"] } }], not: { required: ["qty", "min_qty"] } },
      CompareInput: object({ offers: { type: "array", minItems: 2, maxItems: 20, items: ref("OfferInput"), description: "Labels must be unique. Missing labels default to A through T." }, density: densitySchema, ...formatProperties }, ["offers"]),
      Comparison: object({
        dimension, per: text, currency: nullableText, locale: text, density: number,
        tolerance: { type: "number", description: "Absolute currency amount per comparison unit. Based on 0.000001 per conventional unit (kg, l, item, m or m2), scaled to the requested unit so ranks stay consistent. Dense ranks use a fixed anchor per rank; every cheapest offer is within tolerance of the minimum." },
        same_price: { type: "boolean" }, cheapest: array(text),
        savings: object({ per_unit: unitPriceNumber, percent: percentNumber, formatted_per_unit: text, compared_with: nullableText }),
        verdict: text,
        offers: array(object({ label: text, ...packProperties, ...dealProperties, comparable_total_base: number, comparable_base_unit: text, unit_price: unitPriceNumber, formatted_unit_price: text, rank: integer, cheapest: { type: "boolean" }, difference_from_cheapest: unitPriceNumber, percent_above_cheapest: { ...nullableNumber, description: "Percentage rounded half up to 2 decimals, at most 10 significant digits. Null when the cheapest price is zero and this offer is positive." } })),
      }, ["dimension", "per", "currency", "locale", "tolerance", "same_price", "cheapest", "savings", "verdict", "offers"]),
      Conversion: object({ value: number, from: text, to: text, result: number, dimension, locale: text, formatted: text }),
      Shrink: object({ per: text, currency: nullableText, locale: text, old_unit_price: unitPriceNumber, new_unit_price: unitPriceNumber, formatted_old_unit_price: text, formatted_new_unit_price: text, unit_price_change_percent: percentNumber, pack_price_change_percent: percentNumber, size_change_percent: percentNumber, hidden_price_increase_percentage_points: { type: "number", description: "Unit-price percentage change minus shelf-price percentage change. Can be negative. Rounded half up to 2 decimals, at most 10 significant digits." }, verdict: text }),
    },
  },
};
