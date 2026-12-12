import { describe, expect, it, vi } from "vitest";
import app from "../src/index.ts";
import { openapi } from "../src/openapi.ts";
import readme from "../README.md?raw";

const error = { error: { code: "RATE_LIMITED", message: "Too many requests. Try again in a minute.", field: null, pointer: null, docs: "https://unitprice.nuttakul-sv.workers.dev/#errors" } };

function fakeLimiter(success = true) {
  const limit = vi.fn<RateLimit["limit"]>().mockResolvedValue({ success });
  const binding: RateLimit = { limit };
  return { limit, binding };
}

describe("rate limiting", () => {
  it("allows a request and keys the shared counter by client IP", async () => {
    const { limit, binding } = fakeLimiter();
    for (const path of ["/v1/units", "/v1/parse?text=500g"]) {
      const response = await app.request(path, { headers: { "cf-connecting-ip": "203.0.113.7" } }, { RATE_LIMITER: binding });
      expect(response.status).toBe(200);
      expect(response.headers.get("Cache-Control")).toBe(path === "/v1/units" ? "public, max-age=3600, stale-while-revalidate=86400" : "private, no-store");
    }
    expect(limit).toHaveBeenCalledTimes(2);
    expect(limit).toHaveBeenNthCalledWith(1, { key: "203.0.113.7" });
    expect(limit).toHaveBeenNthCalledWith(2, { key: "203.0.113.7" });
  });

  it("returns an uncached JSON error with CORS and retry headers when blocked", async () => {
    const { limit, binding } = fakeLimiter(false);
    const response = await app.request("/v1/units", { headers: { "cf-connecting-ip": "2001:db8::1" } }, { RATE_LIMITER: binding });
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual(error);
    expect(response.headers.get("Content-Type")).toBe("application/json; charset=utf-8");
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(response.headers.get("Access-Control-Allow-Methods")).toContain("GET");
    expect(response.headers.get("Access-Control-Expose-Headers")).toBe("Retry-After, ETag");
    expect(response.headers.get("Retry-After")).toBe("60");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(limit).toHaveBeenCalledExactlyOnceWith({ key: "2001:db8::1" });
  });

  it("pretty-prints rate-limit errors", async () => {
    const { binding } = fakeLimiter(false);
    const response = await app.request("/v1/units?pretty=1", {}, { RATE_LIMITER: binding });
    expect(response.status).toBe(429);
    expect(await response.text()).toBe(JSON.stringify(error, null, 2));
  });

  it.each([undefined, ""])("uses the anonymous key when the IP header is %s", async ip => {
    const { limit, binding } = fakeLimiter();
    const headers = new Headers();
    if (ip !== undefined) headers.set("cf-connecting-ip", ip);
    expect((await app.request("/v1/units", { headers }, { RATE_LIMITER: binding })).status).toBe(200);
    expect(limit).toHaveBeenCalledExactlyOnceWith({ key: "anonymous" });
  });

  it("exempts GET health checks", async () => {
    const { limit, binding } = fakeLimiter(false);
    const response = await app.request("/v1/health?pretty=1", {}, { RATE_LIMITER: binding });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok", version: "1.4.0" });
    expect(limit).not.toHaveBeenCalled();
  });

  it.each(["/v1/units", "/v1/health", "/v1/missing"])("exempts OPTIONS %s", async path => {
    const { limit, binding } = fakeLimiter(false);
    const response = await app.request(path, { method: "OPTIONS" }, { RATE_LIMITER: binding });
    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(response.headers.get("Retry-After")).toBeNull();
    expect(limit).not.toHaveBeenCalled();
  });

  it.each(["/", "/openapi.json", "/llms.txt", "/missing"])("leaves %s outside rate limiting", async path => {
    const { limit, binding } = fakeLimiter(false);
    const response = await app.request(path, {}, { RATE_LIMITER: binding });
    expect(response.status).toBe(path === "/missing" ? 404 : 200);
    expect(limit).not.toHaveBeenCalled();
  });

  it.each([
    ["GET", "/v1/units"], ["GET", "/v1/parse"], ["GET", "/v1/unit-price"],
    ["GET", "/v1/compare"], ["GET", "/v1/deal"], ["GET", "/v1/convert"], ["GET", "/v1/shrink"],
    ["POST", "/v1/unit-price"], ["POST", "/v1/compare"], ["POST", "/v1/health"],
    ["GET", "/v1/health/"], ["GET", "/v1/missing"], ["DELETE", "/v1/units"],
  ])("limits %s %s before validating input or method", async (method, path) => {
    const { limit, binding } = fakeLimiter(false);
    const response = await app.request(path, { method }, { RATE_LIMITER: binding });
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual(error);
    expect(limit).toHaveBeenCalledTimes(1);
  });

  it("allows requests without a binding in a plain runtime", async () => {
    expect((await app.request("/v1/units")).status).toBe(200);
    expect((await app.request("/v1/units", {}, {})).status).toBe(200);
  });

  it.each([false, true])("fails open when the limiter throws (synchronous=%s)", async synchronous => {
    const { limit, binding } = fakeLimiter();
    if (synchronous) limit.mockImplementation(() => { throw new Error("Counter unavailable."); });
    else limit.mockRejectedValue(new Error("Counter unavailable."));
    const response = await app.request("/v1/parse?text=500g", {}, { RATE_LIMITER: binding });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ total_base: 500 });
    expect(response.headers.get("Retry-After")).toBeNull();
    expect(limit).toHaveBeenCalledTimes(1);
  });
});

describe("rate-limit documentation", () => {
  it("documents 429 only on limited operations", () => {
    for (const [path, item] of Object.entries(openapi.paths)) {
      for (const [method, operation] of Object.entries(item)) {
        expect("429" in operation.responses, `${method.toUpperCase()} ${path}`).toBe(path.startsWith("/v1/") && path !== "/v1/health" && method !== "options");
      }
    }
  });

  it("keeps the limit and privacy wording in each public reference", async () => {
    const limit = "120 requests per minute per IP address, counted separately in each Cloudflare location; over the limit you get 429 with Retry-After.";
    const privacy = "Your IP address is used for short-lived rate limiting. Cloudflare, our infrastructure provider, may process network and request metadata under its own privacy and security policies.";
    for (const document of [readme, JSON.stringify(openapi), await (await app.request("/")).text(), await (await app.request("/llms.txt")).text()]) {
      expect(document).toContain(limit);
      expect(document).toContain(privacy);
    }
  });
});
