import { errorBody } from "./lib/errors.ts";
import { compare, unitPrice } from "./lib/pricing.ts";
import { currencies } from "./lib/currencies.ts";
import { locales } from "./lib/locales.ts";
import { regions } from "./lib/units.ts";
import { cachePolicy, privacy } from "./lib/policy.ts";
import { responseExamples } from "./openapi-examples.ts";
const { healthExample, parseExample, dealExample, unitsExample, convertExample, shrinkExample, textExample } = responseExamples;

// The runtime's locale and currency data can differ from the development machine.
const currenciesExample = currencies({ locale: "ja-JP" });
const localesExample = locales({ locale: "es" });
const regionsExample = regions({ locale: "zh-TW" });
const priceBody = { price: 3, size: "750g", currency: "USD" };
const compareBody = { currency: "USD", offers: [
  { label: "Monthly", price: 12, size: "1month" },
  { label: "Yearly", price: 120, size: "1year" },
], per: "month" };
const priceExample = unitPrice(priceBody);
const compareExample = compare({ offers: [{ price: "3", size: "750g" }, { price: "3.80", size: "1kg" }] });
const postCompareExample = compare(compareBody);
const subscriptionExample = compare({ ...compareBody, offers: compareBody.offers.map(({ price, size }) => ({ price, size })) });
const nativeExample = unitPrice({ price: 60, size: "2斤", region: "TW", currency: "TWD", locale: "zh-TW" });
const taxExample = unitPrice({ price: 100, size: "1kg", currency: "THB", locale: "th-TH", numbering_system: "thai", tax: 7 });

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const text = { type: "string" };
const number = { type: "number", description: "Rounded half up at the response boundary to at most 10 significant digits." };
const percent = { ...number, description: "Percentage rounded to 2 decimal places, at most 10 significant digits." };
const amount = { ...number, minimum: 0, description: "Currency minor digits when currency is supplied; otherwise 4 decimal places per unit and 2 per pack. At most 10 significant digits. Internal calculations stay exact." };
const nullableText = { type: ["string", "null"] };
const dimension = { type: "string", enum: ["mass", "volume", "count", "length", "area", "data", "energy", "time"] };
const system = { type: "string", enum: ["metric", "us", "imperial", "troy", "traditional", "iec", "si"] };
const integer = { type: "integer", minimum: 1, maximum: 1000000 };
const countInput = { oneOf: [integer, { type: "string", maxLength: 32, pattern: "^0*(?:[1-9][0-9]{0,5}|1000000)$" }] };
const size = { type: "string", minLength: 1, maxLength: 200, pattern: "\\S" };
const unitName = { type: "string", minLength: 1, maxLength: 80, pattern: "\\S" };
const exactRate = { type: "string", pattern: "^[0-9]+(?:/[1-9][0-9]*)?$", description: "Exact rate as an integer or reduced numerator/denominator." };
const precision = { type: "integer", minimum: 0, description: "Maximum decimal places used for formatting. Sub-minor prices can use extra places." };
const decimal = { oneOf: [{ type: "string", pattern: "^0*(?:[0-9]{1,9}(?:\\.[0-9]{1,9})?|1000000000(?:\\.0{1,9})?)$", maxLength: 32 }, { type: "number", minimum: 0, maximum: 1000000000, multipleOf: 0.000000001 }], description: "Ordinary non-negative decimal. Money uses currency minor digits (2 by default); quantities allow 9 decimals. Numeric strings follow the same bounds and preserve exact input values." };
const positiveDecimal = { oneOf: [{ type: "string", pattern: "^(?=.*[1-9])0*(?:[0-9]{1,9}(?:\\.[0-9]{1,9})?|1000000000(?:\\.0{1,9})?)$", maxLength: 32 }, { type: "number", exclusiveMinimum: 0, maximum: 1000000000, multipleOf: 0.000000001 }], description: "Positive decimal up to 1000000000, at most 9 decimal places. Numeric strings follow the same bounds." };
const percentInput = { oneOf: [{ type: "string", pattern: "^(?:(?:0*[0-9]|0*[1-9][0-9])(?:\\.\\d{1,6})?|0*100(?:\\.0{1,6})?)$", maxLength: 32 }, { type: "number", minimum: 0, maximum: 100, multipleOf: 0.000001 }], description: "0–100%, up to 6 decimal places." };
const taxFlag = { oneOf: [{ type: "boolean" }, { type: "string", enum: ["true", "false"] }], default: true };
const array = (items: unknown) => ({ type: "array", items });
const object = (properties: Record<string, unknown>, required = Object.keys(properties)) => ({ type: "object", properties, required, additionalProperties: false });
const param = (name: string, description: string, schema: unknown = text, required = false, example?: unknown) => ({ name, in: "query", description, required, schema, ...(example === undefined ? {} : { example }) });
const pretty = param("pretty", "Set to 1 to indent JSON.", { type: "string", enum: ["1"] });
const locale = param("locale", "BCP 47 locale for ambiguous separators and formatting. Unsupported tags use lookup truncation then en, with locale_requested on fallback. Without locale, English grouping applies with warnings. Unicode nu extensions are accepted. Verdict text stays English.", { type: "string", default: "en", maxLength: 80 }, false, "th-TH");
const numbering = param("numbering_system", "Override the locale numbering system with an Intl-supported Unicode id, such as latn, arab, deva, thai, beng or hanidec.", text, false, "thai");
const currency = param("currency", "Intl-supported ISO 4217 code. All offers use the same currency; there are no exchange rates. JPY has 0 minor digits and KWD has 3.", { type: "string", minLength: 3, maxLength: 3 }, false, "USD");
const region = param("region", "ISO 3166 alpha-2 region for ambiguous aliases. Explicit unit ids are stable in every region. Defaults: 斤/两/钱/尺/升 use CN, catty/tael use HK, kin/坪 use JP, cup/pint/quart/gallon use US, ton uses metric tonne. Guessed defaults return warnings.", { type: "string", pattern: "^[A-Za-z]{2}$" }, false, "TW");
const per = param("per", "Any unit id or regional alias in the comparison dimension. Defaults: kg, l, item, m, m2, GB, kWh, month. With density use a mass unit.", unitName, false, "kg");
const tax = param("tax", "Prices before tax: percent from 0 to 100, up to 6 decimals. Applied after the deal, before final basket settlement. Default 0.", percentInput, false, "7");
const includeTax = param("include_tax", "Whether to include tax in prices and totals. Default true; use false for a before-tax comparison.", { type: "boolean", default: true });
const densityInput = { oneOf: [
  { type: "number", exclusiveMinimum: 0, maximum: 100000, multipleOf: 0.000000001 },
  { type: "string", maxLength: 32, pattern: "^(?=.*[1-9])0*(?:[0-9]{1,5}(?:\\.[0-9]{1,9})?|100000(?:\\.0{1,9})?)$" },
] };
const cash = param("cash_increment", "Optional positive cash step in major units with currency precision. Round the accounting total half up to this multiple. No default cash adjustment.", positiveDecimal, false, "0.05");
const density = param("density", "Positive g/ml, up to 100000 and 9 decimal places. Only for mixed mass and volume; other mixed dimensions return 422.", densityInput);
const deal = param("deal", "One of pct:20, off:1.50, bxgy:2,1, multi:3,10, nth:2,50. One deal per offer; quantities include free packs. Incomplete multi groups pay regular price.", text, false, "bxgy:2,1");
const formatting = [currency, locale, numbering, cash];
const pricing = [region, per, ...formatting, tax, includeTax];
const sharedProperties = { cash_increment: positiveDecimal, currency: currency.schema, locale: locale.schema, numbering_system: { ...text, maxLength: 20 }, region: { type: "string", pattern: "^[A-Za-z]{2}$" }, per: unitName, tax: percentInput, include_tax: taxFlag };
const bareSize = { type: "string", pattern: "^(?:\\s*[0-9]+\\s*[xX×])*\\s*(?:[0-9]+\\s+)?[0-9]+(?:[.,/][0-9]+)?\\s*$" };
const localizedString = { type: "string", minLength: 1, maxLength: 32, pattern: "^[0-9٠-٩۰-۹०-९০-৯๐-๙０-９.,，．٫٬’' \u202f\u00a0]+$" };
const priceInput = { ...decimal, oneOf: [localizedString, decimal.oneOf[1]], description: "Money in major units, up to 1000000000. Localized digits and grouping accepted. Use currency minor precision." };
const quantityInput = { ...positiveDecimal, oneOf: [localizedString, positiveDecimal.oneOf[1]] };
const need = param("need", "Target such as 2kg. Minimize cost, then leftover and pack count. Reprice whole packs with deals, tax and cash rounding per offer, independently of qty. Limit 128 summed ceiling counts and 6000 search transitions per request. Oversized searches return 422.", size, false, "2kg");
const priceProperties = { price: priceInput, size, quantity: quantityInput, unit: unitName, count: countInput, deal: { ...text, maxLength: 80 }, qty: countInput, min_qty: countInput, ...sharedProperties };
const priceParams = [param("price", "Price per pack, up to 1000000000 and currency minor digits.", priceInput, true, "3"), param("size", "Pack text such as 750g, 6x330ml, 2斤, 10GB or 1month. Use this OR quantity/unit/count.", size, false, "750g"), param("quantity", "Positive quantity per inner item. Required with unit when size is absent.", quantityInput), param("unit", "Unit id or regional alias; required with quantity."), param("count", "Positive multipack count, only with quantity/unit.", integer), deal, param("qty", "Full packs taken home, including free packs. Default 1. Omit when using min_qty.", integer), param("min_qty", "Alias of qty, not a minimum-spend rule. Do not use both.", integer), ...pricing];
function responseHeaders(policy = "no-store") {
  return {
    "Access-Control-Allow-Origin": { schema: { type: "string", const: "*" } },
    "Cache-Control": { schema: { type: "string", const: policy } },
    ...(policy.startsWith("public") ? { ETag: { description: "Strong SHA-256 validator for these bytes.", schema: text } } : {}),
  };
}

function errorResponse(description: string, code: string, message: string, field: string | null = null, pointer: string | null = field) {
  return { description, headers: responseHeaders(), content: {
    "application/json": { schema: ref("Error"), example: errorBody(code, message, field, pointer) },
  } };
}

const responses = {
  Malformed: errorResponse("Malformed or missing input.", "INVALID_INPUT", "Use pretty=1, or omit it.", "pretty"),
  MalformedJSON: errorResponse("Malformed body or query.", "INVALID_JSON", "The request body must be valid JSON.", "body", null),
  Missing: errorResponse("Unknown route.", "NOT_FOUND", "Route not found. See /openapi.json for available endpoints."),
  Method: errorResponse("Unsupported method. See Allow.", "METHOD_NOT_ALLOWED", "This method is not supported for this route."),
  TooLarge: errorResponse("Body exceeds 102400 bytes.", "BODY_TOO_LARGE", "The request body must not exceed 102400 bytes.", "body", null),
  LongURL: errorResponse("Request URL too long.", "INVALID_INPUT", "The request URL must not exceed 16384 characters.", "query", null),
  UnsupportedType: errorResponse("Expected JSON.", "INVALID_CONTENT_TYPE", "Use Content-Type: application/json.", "body", null),
  UnsupportedCurrency: errorResponse("Unsupported currency or value outside its bounds.", "INVALID_INPUT", "Use a supported ISO 4217 currency code such as USD, JPY or KWD.", "currency"),
  UnsupportedRegion: errorResponse("Unknown region or unit.", "INVALID_INPUT", "Use an ISO 3166 alpha-2 region such as CN, TW, US or GB.", "region"),
  UnsupportedUnit: errorResponse("Invalid quantity or unit.", "UNKNOWN_UNIT", "Unknown unit. Check symbol case or use a name from /v1/units.", "text"),
  Comparison: errorResponse("Incompatible dimensions, invalid value or need work limit.", "DIMENSION_MISMATCH", "The requested unit must match the comparison dimension (mass when density is used).", "per"),
  Conversion: errorResponse("Incompatible dimensions or invalid value.", "DIMENSION_MISMATCH", "Convert units within the same dimension.", "to"),
  Shrink: errorResponse("Incompatible dimensions or invalid value.", "DIMENSION_MISMATCH", "Old and new pack sizes must have the same dimension.", "new_size"),
  ComparisonLimit: errorResponse("Invalid offer or work limit. Split large batches.", "WORK_LIMIT_EXCEEDED", "Split the batch into groups of at most 10 jobs.", "body", ""),
  PriceLimit: errorResponse("Invalid value or work limit. Split large batches.", "WORK_LIMIT_EXCEEDED", "Split the batch into groups of at most 12 jobs.", "body", ""),
  Limited: {
    ...errorResponse("120 requests per minute per IP address, counted separately in each Cloudflare location; over the limit you get 429 with Retry-After.", "RATE_LIMITED", "Too many requests. Try again in a minute."),
    headers: { ...responseHeaders(), "Retry-After": { schema: { type: "string", const: "60" } }, "Access-Control-Expose-Headers": { schema: { type: "string", const: "Retry-After, ETag" } } },
  },
  Internal: errorResponse("Unexpected failure. Retry later.", "INTERNAL_ERROR", "An unexpected error occurred."),
};
const responseRef = (key: keyof typeof responses) => ({ $ref: "#/components/responses/" + key });
const semantic: Record<string, keyof typeof responses> = {
  "/v1/parse": "UnsupportedUnit", "/v1/units": "UnsupportedRegion", "/v1/compare": "Comparison",
  "/v1/unit-price": "UnsupportedCurrency", "/v1/deal": "UnsupportedCurrency",
  "/v1/convert": "Conversion", "/v1/shrink": "Shrink",
};
const tag = (path: string) => !path.startsWith("/v1/") || path === "/v1/health" ? "Service" :
  cachePolicy(path, "GET").startsWith("public") ? "Reference" : "Calculations";
const operationName = (path: string) => path === "/" ? "Demo" : path.split("/").pop()!.split(/[.-]/).map(part => part[0].toUpperCase() + part.slice(1)).join("");

function get(path: string, summary: string, schema: unknown, parameters: unknown[] = [], example?: unknown, media = "application/json", method = "GET") {
  const policy = cachePolicy(path, method);
  const isPublic = policy.startsWith("public");
  const validator = { name: "If-None-Match", in: "header", required: false, schema: text, description: "A matching ETag or * returns 304." };
  const post = method === "POST";
  const semanticKey = post ? (path === "/v1/compare" ? "ComparisonLimit" : "PriceLimit") : semantic[path];
  const sample = example === undefined ? { examples: { live: { externalValue: "https://unitprice.nuttakul-sv.workers.dev" + path } } } : { example };
  return {
    summary, operationId: method.toLowerCase() + operationName(path), tags: [tag(path)],
    parameters: [...parameters, pretty, ...(isPublic ? [validator] : [])],
    responses: {
      "200": { description: "Success.", headers: responseHeaders(policy), content: { [media]: { schema, ...sample } } },
      ...(isPublic ? { "304": { description: "Unchanged. No response body.", headers: responseHeaders(policy) } } : {}),
      "400": responseRef(post ? "MalformedJSON" : "Malformed"),
      "404": responseRef("Missing"), "405": responseRef("Method"), "413": responseRef(post ? "TooLarge" : "LongURL"),
      ...(post ? { "415": responseRef("UnsupportedType") } : {}),
      ...(semanticKey ? { "422": responseRef(semanticKey) } : {}),
      ...(path.startsWith("/v1/") && path !== "/v1/health" ? { "429": responseRef("Limited") } : {}),
      "500": responseRef("Internal"),
    },
  };
}

function preflight(path: string) {
  return { summary: "CORS preflight", operationId: "options" + operationName(path), tags: [tag(path)],
    responses: { "204": { description: "Allows GET, POST, OPTIONS, Content-Type and If-None-Match. Exempt from rate limiting.", headers: responseHeaders() } } };
}

function post(summary: string, input: string, output: string, parameters: unknown[], example: unknown, responseExample: unknown) {
  const maxItems = input === "CompareInput" ? 10 : 12;
  const path = input === "CompareInput" ? "/v1/compare" : "/v1/unit-price";
  return {
    ...get(path, summary, { oneOf: [ref(output), object({ results: array(ref(output)) })] }, parameters, responseExample, "application/json", "POST"),
    description: `Accepts one object or an array of 1–${maxItems} jobs.${input === "CompareInput" ? " Maximum 20 offers across the whole request." : ""} A batch is atomic. Errors identify the job by JSON Pointer. Shared query options apply to every job and must not repeat a body field. A batch counts as one request for rate limiting.`,
    requestBody: { required: true, content: { "application/json": { schema: { oneOf: [ref(input), { type: "array", minItems: 1, maxItems, items: ref(input) }] }, example } } },
  };
}
const warnings = { type: "array", items: text, description: "Ambiguous numeric readings, regional defaults, colloquial conventions, unit overrides and mean-duration assumptions. An absent array is equivalent to no warnings." };
const cost = { total_cost: amount, total_cost_exact: text, formatted_total_cost: text };
const coverage = { packs_needed: integer, ...cost, leftover: number, leftover_unit: text };
const packProperties = { count: integer, size_per_item: number, unit: text, dimension, total_base: number, base_unit: text, warnings };
const packRequired = ["count", "size_per_item", "unit", "dimension", "total_base", "base_unit"];
const basket = { accounting_precision: precision, accounting_total_exact: text, total_exact: text, cash_increment: text, cash_adjustment_exact: text };
const basketRequired = ["accounting_precision", "accounting_total_exact", "total_exact"];
const basketSchema = object(basket, basketRequired);
const dealProperties = { ...basket, effective_price_per_pack_exact: exactRate, deal: nullableText, quantity: integer, original_price: amount, total: amount, effective_price_per_pack: amount, formatted_total: text, formatted_effective_price: text, tax_percent: percent, tax_percent_exact: text, tax_included: { type: "boolean" } };
const dealRequired = [...basketRequired, "effective_price_per_pack_exact", "deal", "quantity", "original_price", "total", "effective_price_per_pack", "formatted_total", "formatted_effective_price"];
const unitSchema = object({ id: text, name: text, symbol: text, aliases: array(text), dimension, factor: number, factor_exact: { type: "string", description: "Exact decimal or numerator/denominator in base units. Numeric factor is capped at 10 significant digits." }, system, regions: array({ type: "string", pattern: "^[A-Z]{2}$" }), source: text, source_url: { type: "string", format: "uri" }, colloquial: { type: "boolean" }, notes: text });

function localizedResult(properties: Record<string, unknown>, required = Object.keys(properties)) {
  return object({ ...properties, locale_requested: text }, required);
}

export const openapi = {
  openapi: "3.1.0",
  info: {
    title: "UnitPrice", version: "1.4.0",
    description: `Worldwide pack, energy, data and subscription price comparison. No key, CORS on every response. Exact decimal and rational calculations; percentages round half up to 2 decimals, money to currency minor digits or 4 per-unit / 2 per-pack decimals without currency. All numeric responses have at most 10 significant digits. Rankings use exact values. Ambiguous aliases use region or documented defaults with warnings; canonical ids never change with region. Month=1/12 of a 365.2425-day Gregorian year, quarter=year/4; these are duration conventions, not calendar arithmetic. Generic goods compare as items; callers choose comparable products. No exchange rates or product densities are inferred. URLs are limited to 16384 characters; bodies to 102400 bytes. 120 requests per minute per IP address, counted separately in each Cloudflare location; over the limit you get 429 with Retry-After. GET /v1/health and OPTIONS preflight are exempt. Limited responses have Retry-After: 60 and Cache-Control: no-store; missing or failing limiter bindings fail open. Byte symbols, SI energy symbols, mg, mm and ml are case-sensitive (mL accepted). Unsupported bits, mWh and mJ return UNKNOWN_UNIT. ${privacy}`,
    license: { name: "MIT", identifier: "MIT" }, contact: { url: "https://github.com/nuttakulsv/unitprice" },
  },
  servers: [{ url: "https://unitprice.nuttakul-sv.workers.dev", description: "Live API" }, { url: "/", description: "Current host" }],
  security: [],
  "x-example-requests": {
    "GET /": { path: "/" }, "GET /openapi.json": { path: "/openapi.json" }, "GET /llms.txt": { path: "/llms.txt" },
    "GET /v1/health": { path: "/v1/health" }, "GET /v1/units": { path: "/v1/units?dimension=mass" },
    "GET /v1/currencies": { path: "/v1/currencies?locale=ja-JP" }, "GET /v1/locales": { path: "/v1/locales?locale=es" }, "GET /v1/regions": { path: "/v1/regions?locale=zh-TW" },
    "GET /v1/parse": { path: "/v1/parse?text=6x330ml" },
    "GET /v1/unit-price": { path: "/v1/unit-price?price=3&size=750g&currency=USD" },
    "POST /v1/unit-price": { path: "/v1/unit-price", body: priceBody },
    "GET /v1/compare": { path: "/v1/compare?offer=3@750g&offer=3.80@1kg" },
    "POST /v1/compare": { path: "/v1/compare", body: compareBody },
    "GET /v1/deal": { path: "/v1/deal?price=2.5&deal=bxgy:2,1&qty=3" },
    "GET /v1/convert": { path: "/v1/convert?value=2&from=lb&to=kg" },
    "GET /v1/shrink": { path: "/v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g" },
  } as Record<string, { path: string; body?: unknown }>,
  "x-examples": [
    { title: "Mix packs for two kilograms", path: "/v1/compare?offer=3@750g&offer=4.50@1.25kg&need=2kg", response: compare({ offers: [{ price: "3", size: "750g" }, { price: "4.50", size: "1.25kg" }], need: "2kg" }) },
    { title: "German price and reverse multipack", path: "/v1/unit-price?price=1.234,56&size=500g%20x%206&locale=de-DE&currency=EUR", response: unitPrice({ price: "1.234,56", size: "500g x 6", locale: "de-DE", currency: "EUR" }) },
    { title: "Taiwan market rice", path: "/v1/unit-price?price=60&size=2%E6%96%A4&region=TW&currency=TWD&locale=zh-TW", response: nativeExample },
    { title: "Monthly and yearly subscriptions", path: "/v1/compare?offer=12@1month&offer=120@1year&currency=USD&per=month", response: subscriptionExample },
    { title: "Thai numerals and 7% tax", path: "/v1/unit-price?price=100&size=1kg&currency=THB&locale=th-TH&numbering_system=thai&tax=7", response: taxExample },
  ],
  paths: {
    "/": { get: get("/", "Interactive comparison tool and full reference", text, [param("state", "Legacy query links only. New links use an optional client-side fragment after confirmation. Avoid sensitive inputs.")], undefined, "text/html"), options: preflight("/") },
    "/openapi.json": { get: get("/openapi.json", "OpenAPI 3.1 reference", { type: "object", additionalProperties: true }), options: preflight("/openapi.json") },
    "/llms.txt": { get: get("/llms.txt", "Plain text API reference", text, [], textExample, "text/plain"), options: preflight("/llms.txt") },
    "/v1/health": { get: get("/v1/health", "Health and version (rate-limit exempt)", object({ status: { type: "string", const: "ok" }, version: { type: "string", const: "1.4.0" } }), [], healthExample), options: preflight("/v1/health") },
    "/v1/units": { get: get("/v1/units", "Worldwide units and localized dropdown groups", ref("Registry"), [param("dimension", "Filter by dimension.", dimension), param("system", "Filter by measurement system.", system), region, locale], unitsExample), options: preflight("/v1/units") },
    "/v1/currencies": { get: get("/v1/currencies", "Every Intl-supported currency, name, symbol and minor digits", ref("Currencies"), [locale], currenciesExample), options: preflight("/v1/currencies") },
    "/v1/locales": { get: get("/v1/locales", "Curated worldwide number locales, native names and samples", ref("Locales"), [locale], localesExample), options: preflight("/v1/locales") },
    "/v1/regions": { get: get("/v1/regions", "Regions with region-specific units and localized names", ref("Regions"), [locale], regionsExample), options: preflight("/v1/regions") },
    "/v1/parse": { get: get("/v1/parse", "Parse a pack size, including native and regional units", ref("Pack"), [param("text", "Examples: 6x330ml, 1 1/2 lb, 2斤, 24 rolls, 10 sq ft, 10GB, 1month. Localized grouping, 500g x 6, 12-pack 330ml and 2 packs of 12 × 330 ml accepted. Four multipack factors at most, product ≤1000000. Compound sizes support lb plus oz.", { type: "string", maxLength: 200 }, true, "6x330ml"), region, locale], parseExample), options: preflight("/v1/parse") },
    "/v1/unit-price": {
      get: get("/v1/unit-price", "Price a pack per conventional or requested unit", ref("PriceResult"), priceParams, priceExample),
      post: post("Price one pack or a batch", "PriceInput", "PriceResult", pricing, priceBody, priceExample), options: preflight("/v1/unit-price"),
    },
    "/v1/compare": {
      get: get("/v1/compare", "Compare 2–20 offers in a common unit", ref("Comparison"), [{ ...param("offer", "Repeat 2–20 times as price@size. Labels default to A through T. Use POST for custom labels, unit overrides, deals or per-offer region/tax.", { type: "array", minItems: 2, maxItems: 20, items: text }, true, ["3@750g", "3.80@1kg"]), style: "form", explode: true }, density, need, ...pricing], compareExample),
      post: post("Compare offers or a batch of comparisons", "CompareInput", "Comparison", [density, need, ...pricing], compareBody, postCompareExample), options: preflight("/v1/compare"),
    },
    "/v1/deal": { get: get("/v1/deal", "Deal total for the actual number of packs taken home", ref("DealResult"), [priceParams[0], { ...deal, required: true }, param("qty", "Actual packs, including free packs; default 1.", integer), ...formatting, tax, includeTax], dealExample), options: preflight("/v1/deal") },
    "/v1/convert": { get: get("/v1/convert", "Convert within one dimension using exact definitions", ref("Conversion"), [param("value", "Non-negative value up to 1000000000, at most 9 decimals.", decimal, true, "2"), param("from", "Source unit id or alias.", text, true, "lb"), param("to", "Destination unit id or alias.", text, true, "kg"), region, locale, numbering], convertExample), options: preflight("/v1/convert") },
    "/v1/shrink": { get: get("/v1/shrink", "Unit-price change and hidden price increase", ref("Shrink"), [param("old_price", "Positive previous price. Must remain positive after settlement.", priceInput, true, "3"), param("old_size", "Previous pack size.", size, true, "500g"), param("new_price", "Non-negative new price.", priceInput, true, "3"), param("new_size", "New size in the same dimension.", size, true, "450g"), region, ...formatting, tax, includeTax], shrinkExample), options: preflight("/v1/shrink") },
  },
  components: { responses, schemas: {
    Error: object({ error: object({ code: { type: "string", pattern: "^[A-Z][A-Z_]+$", examples: ["INVALID_INPUT", "UNKNOWN_UNIT", "DIMENSION_MISMATCH", "RATE_LIMITED"] }, message: text, field: nullableText, pointer: nullableText, docs: { type: "string", format: "uri" } }) }),
    Need: object({ quantity: number, unit: text, total_base: number, base_unit: text }),
    Plan: object({ ...coverage, purchases: array(object({ label: text, packs: integer, ...cost })) }),
    Unit: unitSchema,
    Registry: localizedResult({ base_units: object({ mass: text, volume: text, count: text, length: text, area: text, data: text, energy: text, time: text }), units: array(ref("Unit")), locale: text, groups: array(object({ dimension, label: text, units: array(ref("Unit")) })) }),
    Currencies: localizedResult({ locale: text, currencies: array(object({ code: text, name: text, symbol: text, minor_units: { type: "integer", minimum: 0 }, sample: text })) }),
    Locales: localizedResult({ locale: text, locales: array(object({ tag: text, name: text, english_name: text, native_name: text, numbering_system: text, sample_number: text, sample_currency: text, sample_currency_code: { type: "string", const: "USD" } })) }),
    Regions: localizedResult({ locale: text, regions: array(object({ code: text, name: text })) }),
    Pack: localizedResult({ ...packProperties, locale: text }, [...packRequired, "locale"]),
    Rate: object({ unit: text, quantity: number, unit_price_exact: exactRate, display_precision: precision, price: amount, formatted: text }),
    PriceInput: { ...object(priceProperties, ["price"]), properties: { ...priceProperties, size: { ...size, not: bareSize } }, oneOf: [{ required: ["size"], not: { anyOf: [{ required: ["quantity"] }, { required: ["unit"] }, { required: ["count"] }] } }, { required: ["quantity", "unit"], not: { required: ["size"] } }], not: { required: ["qty", "min_qty"] } },
    OfferInput: { if: { required: ["size"], properties: { size: bareSize } }, then: { required: ["unit"] }, ...object({ label: { type: "string", minLength: 1, maxLength: 80 }, ...Object.fromEntries(Object.entries(priceProperties).filter(([key]) => !["currency", "locale", "numbering_system", "per", "cash_increment"].includes(key))) }, ["price"]), description: "Use size text, or quantity/unit/count. With size text, unit may override its parsed unit or supply one for strings like 500 and 6x330. Count and quantity cannot be combined with size. Per-offer region and tax override comparison defaults. Labels must be unique. qty/min_qty default to 1.", oneOf: [{ required: ["size"], not: { anyOf: [{ required: ["quantity"] }, { required: ["count"] }] } }, { required: ["quantity", "unit"], not: { required: ["size"] } }], not: { required: ["qty", "min_qty"] } },
    CompareInput: object({ offers: { type: "array", minItems: 2, maxItems: 20, items: ref("OfferInput") }, need: size, density: densityInput, ...sharedProperties }, ["offers"]),
    PriceResult: localizedResult({ ...packProperties, ...dealProperties, currency: nullableText, locale: text, price_per_base_exact: exactRate, price_per_base: amount, per_base_unit: text, display: ref("Rate"), per_100: ref("Rate"), requested: ref("Rate") }, [...packRequired, ...dealRequired, "currency", "locale", "price_per_base_exact", "price_per_base", "per_base_unit", "display", "requested"]),
    DealResult: localizedResult({ ...dealProperties, warnings, currency: nullableText, locale: text }, [...dealRequired, "currency", "locale"]),
    Comparison: localizedResult({ need: ref("Need"), cheapest_plan: ref("Plan"), dimension, per: text, currency: nullableText, locale: text, warnings, density: number, tolerance: { ...number, description: "0.000001 currency units per conventional unit, scaled to the requested unit. Dense ranks use a fixed anchor; ranks use exact prices before output rounding." }, same_price: { type: "boolean" }, exact_tie: { type: "boolean", description: "Every rate is equal before rounding." }, within_tolerance: { type: "boolean", description: "All offers share rank one. Free and paid offers never tie." }, cheapest: array(text), savings: object({ per_unit_exact: exactRate, per_unit: amount, percent, formatted_per_unit: text, compared_with: nullableText }), verdict: text, offers: array(object({ ...coverage, label: text, ...packProperties, ...dealProperties, comparable_total_base: number, comparable_base_unit: text, unit_price_exact: exactRate, display_precision: precision, unit_price: amount, formatted_unit_price: text, rank: integer, cheapest: { type: "boolean" }, difference_from_cheapest: amount, percent_above_cheapest: { type: ["number", "null"], description: "2 decimal places; null for a positive price above a free offer." } }, ["label", ...packRequired, ...dealRequired, "comparable_total_base", "comparable_base_unit", "unit_price_exact", "display_precision", "unit_price", "formatted_unit_price", "rank", "cheapest", "difference_from_cheapest", "percent_above_cheapest"])) }, ["dimension", "per", "currency", "locale", "warnings", "tolerance", "same_price", "exact_tie", "within_tolerance", "cheapest", "savings", "verdict", "offers"]),
    Conversion: localizedResult({ value: number, from: text, to: text, result: number, dimension, locale: text, formatted: text, warnings }, ["value", "from", "to", "result", "dimension", "locale", "formatted"]),
    Shrink: localizedResult({ old_basket: basketSchema, new_basket: basketSchema, old_unit_price_exact: exactRate, new_unit_price_exact: exactRate, per: text, currency: nullableText, locale: text, old_unit_price: amount, new_unit_price: amount, formatted_old_unit_price: text, formatted_new_unit_price: text, unit_price_change_percent: percent, pack_price_change_percent: percent, size_change_percent: percent, hidden_price_increase_percentage_points: { ...percent, description: "Unit-price change minus pack-price change, in percentage points. Can be negative." }, verdict: text, warnings, tax_percent: percent, tax_percent_exact: text, tax_included: { type: "boolean" } }, ["per", "currency", "locale", "old_basket", "new_basket", "old_unit_price_exact", "new_unit_price_exact", "old_unit_price", "new_unit_price", "formatted_old_unit_price", "formatted_new_unit_price", "unit_price_change_percent", "pack_price_change_percent", "size_change_percent", "hidden_price_increase_percentage_points", "verdict"]),
  } },
};
