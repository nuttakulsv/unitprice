import { Hono } from "hono";
import { InputError, fail, record } from "./lib/errors.ts";
import { registry } from "./lib/units.ts";
import { packJSON, parsePack } from "./lib/parse.ts";
import { compare, convert, priceFields, shrink, unitPrice } from "./lib/pricing.ts";
import { applyDeal } from "./lib/deals.ts";
import { formatOptions, money } from "./lib/format.ts";
import { openapi } from "./openapi.ts";
import { page } from "./page.ts";

const app = new Hono<{ Variables: { bodyText: string } }>();
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Cache-Control": "public, max-age=86400",
  "X-Content-Type-Options": "nosniff",
};
const json = (data: unknown, pretty = false, status = 200) => new Response(JSON.stringify(data, null, pretty ? 2 : undefined), { status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });
const methods: Record<string, string[]> = {
  "/": ["GET"], "/openapi.json": ["GET"], "/llms.txt": ["GET"],
  "/v1/health": ["GET"], "/v1/units": ["GET"], "/v1/parse": ["GET"],
  "/v1/unit-price": ["GET", "POST"], "/v1/compare": ["GET", "POST"],
  "/v1/deal": ["GET"], "/v1/convert": ["GET"], "/v1/shrink": ["GET"],
};

function query(url: string, allowed: readonly string[], repeat?: string): Record<string, unknown> {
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

app.use("*", async (c, next) => {
  if (c.req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  const pretty = new URL(c.req.url).searchParams.getAll("pretty");
  if (pretty.length > 1 || (pretty.length && pretty[0] !== "1")) fail("Use pretty=1, or omit it.", "pretty");
  if (c.req.url.length > 16384) fail("The request URL must not exceed 16384 characters.", "query");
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
    const response = json({ error: { code: "METHOD_NOT_ALLOWED", message: "This method is not supported for this route." } }, pretty[0] === "1", 405);
    response.headers.set("Allow", [...allowed, "OPTIONS"].join(", "));
    return response;
  }
  await next();
});

app.onError((error, c) => {
  const known = error instanceof InputError ? error : new InputError("INVALID_REQUEST", "The request could not be processed. Check the documented input format.");
  return json({ error: { code: known.code, message: known.message, ...(known.field ? { field: known.field } : {}) } }, c.req.query("pretty") === "1", known.status);
});
app.notFound(c => json({ error: { code: "NOT_FOUND", message: "Route not found. See /openapi.json for available endpoints." } }, c.req.query("pretty") === "1", 404));

app.get("/", c => {
  query(c.req.url, []);
  return new Response(page, { headers: { ...headers, "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'", "Referrer-Policy": "no-referrer" } });
});
app.get("/openapi.json", c => { query(c.req.url, []); return json(openapi, c.req.query("pretty") === "1"); });
app.get("/llms.txt", c => {
  query(c.req.url, []);
  return new Response(`UnitPrice 1.0.0\nCompare pack prices per kilogram, litre or item, including multipacks and deals.\nBase URL: ${new URL(c.req.url).origin}\nGET / — documentation and live demo\nGET /v1/health — service version\nGET /v1/units?dimension=mass — units registry\nGET /v1/parse?text=6x330ml — pack size parser\nGET /v1/unit-price?price=3&size=750g — unit pricing\nPOST /v1/unit-price — single object or array of up to 100 pricing inputs\nGET /v1/compare?offer=3@750g&offer=4@1kg — compare 2–20 offers\nPOST /v1/compare — comparison object or array of up to 100 comparisons\nGET /v1/deal?price=2.5&deal=bxgy:2,1&qty=3 — deal total\nGET /v1/convert?value=2&from=lb&to=kg — same-dimension conversion\nGET /v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g — unit-price change\nGET /openapi.json — complete OpenAPI 3.1 reference\nGET /llms.txt — plain text API reference\nResponse precision: half-up rounding; percentages 2 decimals; money currency minor digits, or 4 decimals per unit and 2 per pack without currency; all JSON numbers at most 10 significant digits. Calculations and rankings remain exact. factor_exact strings retain full definitions; formatted money retains full minor-unit precision.\nLimits: 102400-byte bodies, 16384-character URLs, 20 offers per comparison, 100 jobs per batch. No key. CORS enabled. No request storage.\n`, { headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" } });
});
app.get("/v1/health", c => { query(c.req.url, []); return json({ status: "ok", version: "1.0.0" }, c.req.query("pretty") === "1"); });
app.get("/v1/units", c => json(registry(query(c.req.url, ["dimension"]).dimension), c.req.query("pretty") === "1"));
app.get("/v1/parse", c => {
  const input = query(c.req.url, ["text"]);
  return json(packJSON(parsePack(input.text, "text")), c.req.query("pretty") === "1");
});
app.get("/v1/unit-price", c => json(unitPrice(query(c.req.url, priceFields)), c.req.query("pretty") === "1"));
app.get("/v1/compare", c => {
  const input = query(c.req.url, ["offer", "density", "per", "currency", "locale"], "offer");
  const offers = (input.offer as string[] | undefined)?.map(offer => {
    const parts = offer.split("@");
    if (parts.length !== 2) fail("Use repeated offer=price@size parameters.", "offer");
    return { price: parts[0], size: parts[1] };
  });
  delete input.offer;
  return json(compare({ ...input, offers }), c.req.query("pretty") === "1");
});

function batch(value: unknown, action: (input: unknown) => unknown) {
  if (!Array.isArray(value)) return action(value);
  if (!value.length || value.length > 100) fail("A batch must contain between 1 and 100 items.", "body");
  return { results: value.map((item, index) => {
    try { return action(item); }
    catch (error) {
      if (error instanceof InputError) error.field = `[${index}]${error.field ? `.${error.field}` : ""}`;
      throw error;
    }
  }) };
}

for (const [path, action] of [["/v1/unit-price", unitPrice], ["/v1/compare", compare]] as const) {
  app.post(path, c => {
    const shared = query(c.req.url, ["currency", "locale", "per", ...(path === "/v1/compare" ? ["density"] : [])]);
    if (!/^application\/json(?:\s*;|$)/i.test(c.req.header("content-type") ?? "")) fail("Use Content-Type: application/json.", "body", "INVALID_CONTENT_TYPE");
    let value: unknown;
    try { value = JSON.parse(c.get("bodyText") ?? ""); }
    catch { fail("The request body must be valid JSON.", "body", "INVALID_JSON"); }
    const result = batch(value, item => {
      const body = record(item);
      for (const key of Object.keys(shared)) if (body[key] !== undefined) fail("Set shared parameters in either the query or body, without repeating them.", key);
      return action({ ...shared, ...body });
    });
    return json(result, c.req.query("pretty") === "1");
  });
}
app.get("/v1/deal", c => {
  const input = query(c.req.url, ["price", "deal", "qty", "currency", "locale"]);
  if (input.deal === undefined) fail("Provide a deal expression.", "deal");
  const options = formatOptions(input);
  const result = applyDeal(money(input.price, "price", options), input.deal, input.qty, options);
  return json({ ...result.json, currency: options.currency ?? null, locale: options.locale }, c.req.query("pretty") === "1");
});
app.get("/v1/convert", c => json(convert(query(c.req.url, ["value", "from", "to", "locale"])), c.req.query("pretty") === "1"));
app.get("/v1/shrink", c => json(shrink(query(c.req.url, ["old_price", "old_size", "new_price", "new_size", "currency", "locale"])), c.req.query("pretty") === "1"));

export default app;
