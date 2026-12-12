import { describe, expect, it } from "vitest";
import app from "../src/index.ts";
import { openapi } from "../src/openapi.ts";

const query = (path: string, input: Record<string, string>) => `${path}?${new URLSearchParams(input)}`;
const post = (path: string, input: unknown, suffix = "") => app.request(path + suffix, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
const offers = [{ price: 3, size: "750g" }, { price: 4, size: "1kg" }];
const examples: Record<string, string> = {
  "/v1/parse": "/v1/parse?text=6x330ml", "/v1/unit-price": "/v1/unit-price?price=3&size=750g",
  "/v1/compare": "/v1/compare?offer=3@750g&offer=4@1kg",
  "/v1/deal": "/v1/deal?price=2.5&deal=bxgy:2,1&qty=3",
  "/v1/convert": "/v1/convert?value=2&from=lb&to=kg",
  "/v1/shrink": "/v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g",
};

describe("documented routes", () => {
  for (const [path, entry] of Object.entries(openapi.paths)) {
    it(`serves every documented method for ${path}`, async () => {
      for (const method of Object.keys(entry)) {
        const response = method === "post" ? await post(path, path === "/v1/compare" ? { offers } : { price: 3, size: "750g" })
          : await app.request(examples[path] ?? path, { method: method.toUpperCase() });
        expect(response.status).toBe(method === "options" ? 204 : 200);
        expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
        const policy = method !== "get" || path === "/v1/health" ? "no-store"
          : ["/v1/units", "/v1/locales", "/v1/regions", "/v1/currencies"].includes(path) ? "public, max-age=3600, stale-while-revalidate=86400"
          : path.startsWith("/v1/") ? "private, no-store" : "public, max-age=300, stale-while-revalidate=3600";
        expect(response.headers.get("Cache-Control")).toBe(policy);
        if (method !== "options" && path !== "/" && path !== "/llms.txt") {
          expect(response.headers.get("Content-Type")).toBe("application/json; charset=utf-8");
          expect(await response.json()).toBeTypeOf("object");
        }
      }
    });
    it(`rejects unknown query parameters on ${path}`, async () => {
      const response = await app.request(`${path}?typo=1`);
      expect(response.status).toBe(400);
      expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
      expect(await response.json()).toMatchObject({ error: { code: "UNKNOWN_PARAMETER", field: "typo" } });
    });
    it(`rejects unsupported methods on ${path}`, async () => {
      const response = await app.request(path, { method: "PUT" });
      expect(response.status).toBe(405);
      expect(response.headers.get("Allow")).toContain("GET");
      expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
      expect(await response.json()).toMatchObject({ error: { code: "METHOD_NOT_ALLOWED" } });
    });
  }
  it("serves the page with an accessible live demo and inline assets", async () => {
    const response = await app.request("/");
    const html = await response.text();
    expect(response.headers.get("Content-Type")).toContain("text/html");
    expect(response.headers.get("Content-Security-Policy")).toContain("connect-src 'self'");
    for (const snippet of ["fetch(location.origin +", "<noscript>", "prefers-color-scheme:dark", 'aria-live="polite"', 'for="price-a"', "POST /v1/compare", "POST /v1/unit-price"]) expect(html).toContain(snippet);
    expect(html).not.toMatch(/<(?:script|link)[^>]+(?:src|href)="https?:/);
  });
  it("returns the actual health and reference documents", async () => {
    expect(await (await app.request("/v1/health")).json()).toEqual({ status: "ok", version: "1.4.0" });
    expect(await (await app.request("/openapi.json")).json()).toEqual(openapi);
    const response = await app.request("https://example.test/llms.txt");
    expect(response.headers.get("Content-Type")).toContain("text/plain");
    const text = await response.text();
    expect(text).toContain("Base URL: https://example.test");
    for (const path of Object.keys(openapi.paths)) expect(text).toContain(path);
  });
});

describe("request conventions", () => {
  it.each(["/missing", "/v1/health/", "/v2/health"])("returns JSON 404 for %s", async path => {
    const response = await app.request(path);
    expect(response.status).toBe(404);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(await response.json()).toMatchObject({ error: { code: "NOT_FOUND" } });
  });
  it("answers unknown-route preflight without reading a body", async () => {
    const response = await app.request("/missing", { method: "OPTIONS", headers: { Origin: "https://example.org", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "Content-Type" } });
    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Headers")).toBe("Content-Type, If-None-Match");
    expect(response.headers.get("Access-Control-Allow-Methods")).toContain("POST");
  });
  it("pretty-prints success and errors", async () => {
    expect(await (await app.request("/v1/health?pretty=1")).text()).toContain('\n  "status"');
    expect(await (await app.request("/missing?pretty=1")).text()).toContain('\n  "error"');
  });
  it.each(["pretty=0", "pretty=1&pretty=1", "locale=en&locale=de", "price=3&price=4"]) ("rejects duplicate or invalid parameters %s", async params => {
    const response = await app.request(`/v1/unit-price?size=1kg&${params}`);
    expect(response.status).toBe(400);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });
  it("limits URL length", async () => expect((await app.request("/v1/parse?text=" + "a".repeat(16400))).status).toBe(413));
  it.each(["", "1", "102401"])("limits actual body bytes despite length header %s", async length => {
    const headers = new Headers({ "Content-Type": "application/json" });
    if (length) headers.set("Content-Length", length);
    const response = await app.request("/v1/unit-price", { method: "POST", headers, body: " ".repeat(102401) });
    expect(response.status).toBe(413);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(await response.json()).toMatchObject({ error: { code: "BODY_TOO_LARGE", field: "body" } });
  });
  it("accepts the exact body limit", async () => {
    const data = JSON.stringify({ price: 3, size: "750g" });
    const response = await app.request("/v1/unit-price", { method: "POST", headers: { "Content-Type": "application/json" }, body: data.padEnd(102400) });
    expect(response.status).toBe(200);
  });
  it.each([["text/plain", "{}", "INVALID_CONTENT_TYPE"], ["application/json", "{", "INVALID_JSON"], ["application/json", "", "INVALID_JSON"], ["application/json", "null", "INVALID_INPUT"]])("handles malformed POST %s %s", async (type, body, code) => {
    const response = await app.request("/v1/compare", { method: "POST", headers: { "Content-Type": type }, body });
    expect(response.status).toBe(type === "text/plain" ? 415 : 400);
    expect(await response.json()).toMatchObject({ error: { code } });
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });
  it("rejects invalid UTF-8", async () => {
    const response = await app.request("/v1/compare", { method: "POST", headers: { "Content-Type": "application/json" }, body: new Uint8Array([0xff]) });
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: { code: "INVALID_JSON" } });
  });
  it("never sets cookies", async () => expect((await app.request("/v1/health")).headers.has("Set-Cookie")).toBe(false));
});

describe("endpoint results and invalid inputs", () => {
  it.each([
    ["/v1/parse?text=6x330ml", { count: 6, total_base: 1980 }],
    ["/v1/units?dimension=mass", { base_units: { mass: "g" } }],
    ["/v1/unit-price?price=3&size=750g", { display: { price: 4 }, per_100: { price: 0.4 } }],
    ["/v1/unit-price?price=3&quantity=330&unit=ml&count=6", { count: 6, total_base: 1980 }],
    ["/v1/compare?offer=3@750g&offer=4@1kg", { same_price: true, cheapest: ["A", "B"] }],
    ["/v1/deal?price=2.5&deal=bxgy:2,1&qty=3", { total: 5, quantity: 3 }],
    ["/v1/convert?value=2&from=lb&to=kg", { result: 0.90718474 }],
    ["/v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g", { old_unit_price: 6 }],
  ])("returns a real calculation for %s", async (path, expected) => {
    const response = await app.request(path);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject(expected);
  });
  it.each([
    ["/v1/units?dimension=wrong", 422], ["/v1/parse", 400], ["/v1/parse?text=500", 400],
    ["/v1/parse?text=1furlong", 422], ["/v1/unit-price?price=-3&size=750g", 422],
    ["/v1/unit-price?price=3&quantity=0&unit=g", 422], ["/v1/unit-price?price=NaN&size=1kg", 400],
    ["/v1/unit-price?price=3&size=1kg&currency=ZZZ", 422], ["/v1/unit-price?price=3&size=1kg&locale=no_such_locale", 400],
    ["/v1/unit-price?price=3&size=1kg&per=l", 422], ["/v1/compare?offer=3@1g", 400],
    ["/v1/compare?offer=3@1g&offer=2@1l", 422], ["/v1/compare?offer=3@1g&offer=2@1item&density=1", 422],
    ["/v1/compare?offer=oops&offer=2@1g", 400], ["/v1/deal?price=3", 400],
    ["/v1/deal?price=3&deal=blah", 400], ["/v1/deal?price=3&deal=pct:20&qty=0", 422],
    ["/v1/convert?value=1&from=g&to=l", 422], ["/v1/convert?value=-1&from=g&to=kg", 422],
    ["/v1/shrink?old_price=0&old_size=1g&new_price=3&new_size=1g", 422],
    ["/v1/shrink?old_price=3&old_size=1g&new_price=3&new_size=1l", 422],
  ])("returns a documented error for %s", async (path, status) => {
    const response = await app.request(path);
    expect(response.status).toBe(status);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    const body = await response.json() as { error: { code: string; message: string; field?: string } };
    expect(body.error.code).toMatch(/^[A-Z][A-Z_]+$/);
    expect(body.error.message.length).toBeGreaterThan(5);
    expect(body.error.field).toBeTypeOf("string");
  });
  it("accepts URI-encoded comma decimal and spaces", async () => {
    const response = await app.request(query("/v1/parse", { text: "1,5 kg" }));
    expect(await response.json()).toMatchObject({ total_base: 1500 });
  });
  it.each([
    ["/v1/parse?text=oops", "text"],
    ["/v1/shrink?old_price=1&old_size=oops&new_price=1&new_size=1g", "old_size"],
    ["/v1/shrink?old_price=1&old_size=1g&new_price=1&new_size=oops", "new_size"],
  ])("uses the actual parameter name for %s", async (path, field) => {
    const response = await app.request(path);
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: { field } });
  });
  it("converts mass/volume comparisons with density", async () => {
    const response = await app.request("/v1/compare?offer=2@1l&offer=2@800g&density=0.8");
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ same_price: true });
  });
});

describe("POST and batch", () => {
  it("supports per-offer deals, labels and actual quantity", async () => {
    const response = await post("/v1/compare", { offers: [{ label: "Regular", price: 2.5, size: "500g" }, { label: "Deal", price: 2.5, size: "500g", deal: "bxgy:2,1", min_qty: 3 }] });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ cheapest: ["Deal"], offers: [{ label: "Regular", rank: 2 }, { label: "Deal", total: 5, rank: 1 }] });
  });
  it("accepts 12 price jobs with shared query options", async () => {
    const response = await post("/v1/unit-price", Array.from({ length: 12 }, () => ({ price: 3, size: "750g" })), "?currency=USD&locale=de-DE&per=lb&pretty=1");
    expect(response.status).toBe(200);
    const data = await response.json() as { results: { currency: string; locale: string; requested: { unit: string } }[] };
    expect(data.results).toHaveLength(12);
    expect(data.results[0]).toMatchObject({ currency: "USD", locale: "de-DE", requested: { unit: "lb" } });
  });
  it("accepts comparison batches", async () => {
    const response = await post("/v1/compare", [{ offers }, { offers }]);
    expect(response.status).toBe(200);
    const data = await response.json() as { results: unknown[] };
    expect(data.results).toHaveLength(2);
  });
  it.each([[], [null], [{ price: 1, size: "1g" }, { price: 1, size: "oops" }]].map(input => ({ input })))("rejects invalid batches", async ({ input }) => {
    const response = await post("/v1/unit-price", input);
    expect(response.status).toBe(400);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });
  it("identifies the failing batch index", async () => {
    const response = await post("/v1/unit-price", [{ price: 1, size: "1g" }, { price: 1, size: "oops" }]);
    expect(await response.json()).toMatchObject({ error: { field: "[1].size" } });
  });
  it("rejects duplicate shared options and unknown body fields", async () => {
    expect((await post("/v1/unit-price", { price: 3, size: "1kg", currency: "USD" }, "?currency=USD")).status).toBe(400);
    expect((await post("/v1/compare", { offers, typo: 1 })).status).toBe(400);
    expect((await post("/v1/compare", { offers: [{ price: 3, size: "1kg", typo: 1 }, offers[1]] })).status).toBe(400);
    expect((await post("/v1/unit-price", { price: 3, size: "1kg" }, "?density=1")).status).toBe(400);
  });
  it("returns dimension errors in POST and batch", async () => {
    expect((await post("/v1/compare", { offers: [{ price: 1, size: "1g" }, { price: 1, size: "1l" }] })).status).toBe(422);
    expect((await post("/v1/unit-price", [{ price: 3, size: "1kg", per: "l" }])).status).toBe(422);
  });
});
