import { searchBudget } from "./lib/need.ts";
import { styleHash, scriptHash } from "./page-hashes.ts";
import { cachePolicy, privacy } from "./lib/policy.ts";
import { Hono } from "hono";
import { InputError, describeInput, errorBody, fail, record } from "./lib/errors.ts";
import { regionOption, regions, registry } from "./lib/units.ts";
import { packJSON, parsePack } from "./lib/parse.ts";
import { compare, compareFields, convert, priceFields, shrink, unitPrice } from "./lib/pricing.ts";
import { applyDeal } from "./lib/deals.ts";
import { formatOptions, localeFields, money } from "./lib/format.ts";
import { openapi } from "./openapi.ts";
import { page } from "./page.ts";
import { currencies } from "./lib/currencies.ts";
import { locales } from "./lib/locales.ts";
import { taxOptions } from "./lib/tax.ts";

const app = new Hono<{
  Bindings: { RATE_LIMITER?: RateLimit };
  Variables: { bodyText: string };
}>();
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, If-None-Match",
  "Access-Control-Expose-Headers": "Retry-After, ETag",
  "Access-Control-Max-Age": "86400",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
};
const json = (data: unknown, pretty = false, status = 200) => new Response(JSON.stringify(data, null, pretty ? 2 : undefined), { status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });
const methods: Record<string, string[]> = {
  "/": ["GET"], "/openapi.json": ["GET"], "/llms.txt": ["GET"],
  "/v1/health": ["GET"], "/v1/units": ["GET"], "/v1/parse": ["GET"],
  "/v1/currencies": ["GET"], "/v1/locales": ["GET"], "/v1/regions": ["GET"],
  "/v1/unit-price": ["GET", "POST"], "/v1/compare": ["GET", "POST"],
  "/v1/deal": ["GET"], "/v1/convert": ["GET"], "/v1/shrink": ["GET"],
};

function readQuery(url: string, allowed: readonly string[], repeat?: string): Record<string, unknown> {
  const params = new URL(url).searchParams;
  const result: Record<string, unknown> = {};
  for (const key of new Set(params.keys())) {
    if (key === "pretty") continue;
    if (!allowed.includes(key)) fail("Unknown parameter.", key, "UNKNOWN_PARAMETER");
    const values = params.getAll(key);
    if (values.length > 1 && key !== repeat) fail("This parameter may only appear once.", key);
    result[key] = key === repeat ? values : values[0];
  }
  return result;
}

function query(...args: Parameters<typeof readQuery>) {
  try { return readQuery(...args); }
  catch (error) {
    if (error instanceof InputError) error.fromQuery = true;
    throw error;
  }
}

async function validatePublic(response: Response, condition?: string) {
  const bytes = await response.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const tag = '"' + btoa(String.fromCharCode(...new Uint8Array(digest))) + '"';
  const headers = new Headers(response.headers);
  headers.set("ETag", tag);
  const match = condition?.split(",").some(value => value.trim() === "*" || value.trim().replace(/^W\//, "") === tag);
  return match ? new Response(null, { status: 304, headers }) : new Response(bytes, { headers });
}

app.use("*", async (c, next) => {
  if (c.req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (c.req.path.startsWith("/v1/") && !(c.req.method === "GET" && c.req.path === "/v1/health")) {
    let blocked = false;
    try {
      const limiter = c.env?.RATE_LIMITER;
      if (limiter) blocked = (await limiter.limit({ key: c.req.header("cf-connecting-ip") || "anonymous" })).success === false;
    } catch {
      // The counter is best effort; binding failures must not interrupt the API.
    }
    if (blocked) {
      const response = json(errorBody("RATE_LIMITED", "Too many requests. Try again in a minute."), c.req.query("pretty") === "1", 429);
      response.headers.set("Retry-After", "60");
      response.headers.set("Cache-Control", "no-store");
      return response;
    }
  }
  if (c.req.url.length > 16384) throw new InputError("INVALID_INPUT", "The request URL must not exceed 16384 characters.", "query", 413);
  const params = new URL(c.req.url).searchParams;
  const pretty = params.getAll("pretty");
  if (pretty.length > 1 || (pretty.length && pretty[0] !== "1")) fail("Use pretty=1, or omit it.", "pretty");
  if (c.req.raw.body) {
    const reader = c.req.raw.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 102400) {
        void reader.cancel().catch(() => undefined);
        throw new InputError("BODY_TOO_LARGE", "The request body must not exceed 102400 bytes.", "body", 413);
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    try { c.set("bodyText", new TextDecoder("utf-8", { fatal: true }).decode(bytes)); }
    catch { fail("The body must contain valid UTF-8 text.", "body", "INVALID_JSON"); }
  }
  const allowed = methods[c.req.path];
  if (allowed && !allowed.includes(c.req.method)) {
    const response = json(errorBody("METHOD_NOT_ALLOWED", "This method is not supported for this route."), pretty[0] === "1", 405);
    response.headers.set("Allow", [...allowed, "OPTIONS"].join(", "));
    return response;
  }
  await next();
  if (c.res.ok && !(c.req.path === "/" && params.has("state"))) {
    const policy = cachePolicy(c.req.path, c.req.method);
    c.res.headers.set("Cache-Control", policy);
    if (policy.startsWith("public")) c.res = await validatePublic(c.res, c.req.header("If-None-Match"));
  }
});

app.onError((error, c) => {
  const pretty = c.req.query("pretty") === "1";
  if (!(error instanceof InputError)) {
    return json(errorBody("INTERNAL_ERROR", "An unexpected error occurred."), pretty, 500);
  }
  return json(describeInput(error, c.req.method, c.req.path), pretty, error.status);
});
app.notFound(c => json(errorBody("NOT_FOUND", "Route not found. See /openapi.json for available endpoints."), c.req.query("pretty") === "1", 404));

const encoder = new TextEncoder();
const html = encoder.encode(page);
const spec = [encoder.encode(JSON.stringify(openapi)), encoder.encode(JSON.stringify(openapi, null, 2))];

app.get("/", c => {
  query(c.req.url, ["state"]);
  return new Response(html, { headers: { ...headers, "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": `default-src 'none'; img-src data:; style-src '${styleHash}'; script-src '${scriptHash}'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'` } });
});
app.get("/openapi.json", c => { query(c.req.url, []); return new Response(spec[c.req.query("pretty") === "1" ? 1 : 0], { headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } }); });
app.get("/llms.txt", c => {
  query(c.req.url, []);
  return new Response(`UnitPrice 1.4.0
Compare pack prices, mobile data, energy and subscriptions using exact worldwide unit definitions.
Base URL: ${new URL(c.req.url).origin}
GET / — interactive comparison tool, shareable state, full reference
GET /v1/health — service version; exempt from rate limiting
GET /v1/units?dimension=mass&system=traditional&region=TW&locale=zh-TW — units, exact factors, sources and localized dropdown groups
GET /v1/currencies?locale=ja-JP — every Intl-supported ISO currency, localized name, symbol, minor units and sample
GET /v1/locales?locale=es — curated worldwide BCP 47 tags, English/native/requested names, numbering systems and samples
GET /v1/regions?locale=en — regions with regional units and localized names
GET /v1/parse?text=6x330ml — pack-size parser, including 500g x 6 and 12-pack 330ml. Optional region and locale.
GET /v1/unit-price?price=60&size=2斤&region=TW&currency=TWD — unit pricing with tax, include_tax, per, locale and numbering_system
POST /v1/unit-price — one pricing object or array of up to 12 pricing jobs
GET /v1/compare?offer=3@750g&offer=4.50@1.25kg&need=2kg — compare 2–20 offers; optional need, region, density, tax, include_tax, per, locale, currency and numbering_system
POST /v1/compare — comparison object or array of up to 10 comparisons (20 offers total); offers allow label, deal, qty/min_qty, unit override, region and tax
GET /v1/deal?price=2.5&deal=bxgy:2,1&qty=3 — purchase total; optional tax, include_tax, locale, currency and numbering_system
GET /v1/convert?value=2&from=lb&to=kg — same-dimension conversion; region, locale and numbering_system supported
GET /v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g — unit-price change; region, tax, include_tax, locale, currency and numbering_system supported
GET /openapi.json — full OpenAPI 3.1 schemas, parameters, examples and errors
GET /llms.txt — plain text reference
Dimensions and bases: mass g; volume ml; count item; length m; area m2; data byte (B); energy Wh; time hour (h). Conventional prices: kg, l, item, m, m2, GB, kWh, month. Density only permits mixed mass and volume.
Regional defaults with warnings: 斤/两/钱/尺/升 use CN, catty/tael use HK, kin/坪 use JP, cup/pint/quart/gallon use US, ton uses metric tonne. Explicit ids never change with region. Market and packaging conventions are marked colloquial.
Prices and sizes accept localized digits, Indian grouping, spaces and apostrophes. Locale disambiguates 1,234. Without locale the English default is 1234 and a warning lists both readings. Locale lookup falls back by truncation then en. Check locale_requested when it differs.
Need: whole packs for a target amount. Each offer has packs_needed, total_cost and leftover. cheapest_plan can mix offers with promotions and tax. Independent of qty. Maximum 128 summed ceiling counts and 6000 search transitions per request.
Symbols: case matters for byte units, SI energy, mg, mm and ml (mL also accepted). Use MB for megabytes. Bits, mWh and mJ are unsupported. POST comparison offers accept size="6x330" with unit="ml".
Time: year=365.2425 days, month=year/12, quarter=year/4. These are mean Gregorian durations, not calendar billing dates. GB is decimal; GiB is binary.
Pricing: tax_percent_exact preserves the rate. Optional cash_increment rounds the final basket half up after accounting settlement. Exact prices are integers or reduced fractions in unit_price_exact. Positive rates display extra digits when needed. Free and paid offers never tie.
Tax: prices are before tax; apply the supplied percent after a deal and before final settlement. include_tax defaults to true. No exchange rates or product densities are inferred.
Response precision: percentages 2 decimals; money currency minor digits, or 4 decimals per unit and 2 per pack without currency; every numeric response at most 10 significant digits. Calculations and rankings stay exact; factor_exact strings and formatted money retain full definitions/monetary precision.
Limits: 102400-byte body, 16384-character URL, 200-character pack text, 20 offers per comparison, 12 price jobs or 10 comparisons with 20 offers total per batch. Split larger batches after 422 WORK_LIMIT_EXCEEDED. No key. CORS on all responses.
120 requests per minute per IP address, counted separately in each Cloudflare location; over the limit you get 429 with Retry-After. GET /v1/health and OPTIONS preflight are exempt. Limited responses have Retry-After: 60 and Cache-Control: no-store. Batches count once. Missing or failing limiter bindings fail open.
Caching: no-store on POST, health and errors. Calculation GETs are private, no-store. Reference GETs cache for 3600 seconds and docs for 300. Public responses support stale-while-revalidate, strong ETags and If-None-Match with 304.
Errors: code, message, field, pointer and docs. GET parameter or POST JSON Pointer, null where unavailable. 400 malformed, 404 unknown path, 405 method, 413 size, 415 content type, 422 semantic or work limit, 429 rate limited, 500 INTERNAL_ERROR.
Privacy: ${privacy} Sharing is optional. Anyone with a share link can read the form values.
Sources and MIT-licensed code: https://github.com/nuttakulsv/unitprice
`, { headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" } });
});
app.get("/v1/health", c => { query(c.req.url, []); return json({ status: "ok", version: "1.4.0" }, c.req.query("pretty") === "1"); });
app.get("/v1/units", c => json(registry(query(c.req.url, ["dimension", "system", "region", "locale"])), c.req.query("pretty") === "1"));
app.get("/v1/currencies", c => json(currencies(query(c.req.url, ["locale"])), c.req.query("pretty") === "1"));
app.get("/v1/locales", c => json(locales(query(c.req.url, ["locale"])), c.req.query("pretty") === "1"));
app.get("/v1/regions", c => json(regions(query(c.req.url, ["locale"])), c.req.query("pretty") === "1"));
app.get("/v1/parse", c => {
  const input = query(c.req.url, ["text", "region", "locale"]);
  const options = formatOptions(input);
  const warnings = options.warnings;
  const pack = parsePack(input.text, "text", { ...options, region: regionOption(input.region), warnings });
  return json({ ...packJSON(pack), ...localeFields(options), ...(warnings.length ? { warnings: [...new Set(warnings)] } : {}) }, c.req.query("pretty") === "1");
});
app.get("/v1/unit-price", c => json(unitPrice(query(c.req.url, priceFields)), c.req.query("pretty") === "1"));
app.get("/v1/compare", c => {
  const input = query(c.req.url, ["offer", ...compareFields.filter(field => field !== "offers")], "offer");
  const offers = (input.offer as string[] | undefined)?.map(offer => {
    const parts = offer.split("@");
    if (parts.length !== 2) fail("Use repeated offer=price@size parameters.", "offer");
    return { price: parts[0], size: parts[1] };
  });
  delete input.offer;
  return json(compare({ ...input, offers }), c.req.query("pretty") === "1");
});

function batch(value: unknown, comparison: boolean, action: (input: unknown) => unknown) {
  if (!Array.isArray(value)) return action(value);
  if (!value.length) fail("A batch must contain at least one item.", "body");
  const limit = comparison ? 10 : 12;
  if (value.length > limit) throw new InputError("WORK_LIMIT_EXCEEDED", `Split the batch into groups of at most ${limit} jobs.`, "body", 422);
  if (comparison) {
    let offers = 0;
    for (const job of value) {
      if (Array.isArray(job?.offers)) offers += job.offers.length;
      if (offers > 20) throw new InputError("WORK_LIMIT_EXCEEDED", "Split comparisons into batches of at most 20 offers in total.", "offers", 422);
    }
  }
  return { results: value.map((item, index) => {
    try { return action(item); }
    catch (error) {
      if (error instanceof InputError) error.prepend(String(index));
      throw error;
    }
  }) };
}

for (const [path, action] of [["/v1/unit-price", unitPrice], ["/v1/compare", compare]] as const) {
  app.post(path, c => {
    const shared = query(c.req.url, ["currency", "locale", "per", "region", "numbering_system", "cash_increment", "tax", "include_tax", ...(path === "/v1/compare" ? ["density", "need"] : [])]);
    if (!/^application\/json(?:\s*;|$)/i.test(c.req.header("content-type") ?? "")) throw new InputError("INVALID_CONTENT_TYPE", "Use Content-Type: application/json.", "body", 415);
    let value: unknown;
    try { value = JSON.parse(c.get("bodyText") ?? ""); }
    catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      fail("The request body must be valid JSON.", "body", "INVALID_JSON");
    }
    const budget = searchBudget();
    const result = batch(value, path === "/v1/compare", item => {
      const body = record(item);
      for (const key of Object.keys(shared)) if (body[key] !== undefined) fail("Set shared parameters in either the query or body, without repeating them.", key);
      try { return action({ ...shared, ...body }, budget); }
      catch (error) {
        if (error instanceof InputError && !error.path.length && error.field && Object.hasOwn(shared, error.field)) error.fromQuery = true;
        throw error;
      }
    });
    return json(result, c.req.query("pretty") === "1");
  });
}
app.get("/v1/deal", c => {
  const input = query(c.req.url, ["price", "deal", "qty", "currency", "locale", "numbering_system", "cash_increment", "tax", "include_tax"]);
  if (input.deal === undefined) fail("Provide a deal expression.", "deal");
  const options = formatOptions(input);
  const tax = taxOptions(input);
  const result = applyDeal(money(input.price, "price", options), input.deal, input.qty, options, tax.multiplier);
  return json({ ...result.json, currency: options.currency ?? null, ...localeFields(options), ...tax.json, ...(options.warnings?.length ? { warnings: options.warnings } : {}) }, c.req.query("pretty") === "1");
});
app.get("/v1/convert", c => json(convert(query(c.req.url, ["value", "from", "to", "locale", "region", "numbering_system"])), c.req.query("pretty") === "1"));
app.get("/v1/shrink", c => json(shrink(query(c.req.url, ["old_price", "old_size", "new_price", "new_size", "currency", "locale", "region", "numbering_system", "cash_increment", "tax", "include_tax"])), c.req.query("pretty") === "1"));

// Compile Hono's route table during isolate initialization, before the first request.
app.router.match("GET", "/");
export default app;
