import { describe, expect, it, vi } from "vitest";
import app from "../src/index.ts";
import { compare, shrink, unitPrice } from "../src/lib/pricing.ts";
import { openapi } from "../src/openapi.ts";
import { page } from "../src/page.ts";
import readme from "../README.md?raw";
import browser from "../examples/browser.html?raw";
import worksheets from "../examples/google-sheets.md?raw";

const post = (path: string, data: unknown) => app.request(path, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
});
const pack = { price: 1, size: "1kg" };
const pair = { offers: [pack, pack] };

describe("pack symbols and overrides", () => {
  it.each(["mWh", "mJ", "b", "kb", "Mb", "Gb", "Mib", "GiB".toLowerCase(), "Mg", "ML", "Mm", "ｍＪ"])("rejects unsupported %s instead of changing its magnitude", async symbol => {
    for (const path of ["/v1/parse?text=6X1" + symbol, "/v1/convert?value=1&from=" + symbol + "&to=B",
      "/v1/unit-price?price=1&quantity=1&unit=" + symbol, "/v1/unit-price?price=1&size=1B&per=" + symbol]) {
      const response = await app.request(path);
      expect(response.status).toBe(422);
      expect(await response.json()).toMatchObject({ error: { code: "UNKNOWN_UNIT" } });
    }
  });
  it.each([["MWh", 1e6], ["MJ", 277.7777778], ["MB", 1e6], ["MiB", 1048576], ["MEGA Bytes", 1e6], ["mL", 1], ["MiLLiGRAMS", 0.001]])("preserves %s", async (symbol, total) => {
    expect(await (await app.request("/v1/parse?text=1" + symbol)).json()).toMatchObject({ total_base: total });
  });
  it.each([["500", 500], ["1.5", 1.5], ["6x330", 1980], ["2 X 6 × 330", 3960], ["1 1/2", 1.5]])("uses all digits of %s with a unit override", async (size, total) => {
    const res = await post("/v1/compare", { offers: [{ price: 1, size, unit: "g" }, pack] });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ offers: [{ unit: "g", total_base: total }, { total_base: 1000 }] });
  });
  it.each(["US", "GB"])("resolves ounce symmetrically in %s", async region => {
    const id = region === "GB" ? "fl_oz_uk" : "fl_oz_us";
    for (const [from, to] of [["ounce", "ml"], ["ml", "ounce"]]) {
      const res = await app.request(`/v1/convert?value=1&region=${region}&from=${from}&to=${to}`);
      expect(await res.json()).toMatchObject({ from: from === "ml" ? from : id, to: to === "ml" ? to : id });
    }
  });
});

describe("accounting and display", () => {
  it.each([
    ["USD", "0.05", "10", "0.06", "3/5"],
    ["JPY", "5", "10", "6", "60"],
    ["KWD", "0.005", "10", "0.006", "3/50"],
    ["USD", "1", "8.875", "1.09", "109/10"],
  ])("settles %s %s at %s percent across all prices", async (currency, price, tax, total, rate) => {
    const options = { currency, tax };
    const offer = { price, size: "100g" };
    const expected = { total_exact: total, tax_percent_exact: tax };
    const single = unitPrice({ ...offer, ...options });
    expect(single).toMatchObject(expected);
    expect(single.display.unit_price_exact).toBe(rate);
    const comparison = compare({ ...options, offers: [offer, offer] });
    expect(comparison.offers[0]).toMatchObject({ ...expected, unit_price_exact: rate });
    const change = shrink({ ...options, old_price: price, old_size: "100g", new_price: price, new_size: "100g" });
    expect(change).toMatchObject({ old_unit_price_exact: rate, new_unit_price_exact: rate, old_unit_price: single.display.price, tax_percent_exact: tax });
    const deal = await app.request("/v1/deal?" + new URLSearchParams({ price, deal: "pct:0", ...options }));
    expect(await deal.json()).toMatchObject(expected);
  });
  it("uses settled totals for both parts of the hidden price change", () => {
    expect(shrink({ old_price: "0.05", new_price: "0.1", old_size: "100g", new_size: "100g", tax: 10 }))
      .toMatchObject({ pack_price_change_percent: 83.33, unit_price_change_percent: 83.33, hidden_price_increase_percentage_points: 0 });
  });
  it("keeps numeric compatibility and makes tiny positive rates visible", () => {
    const result = unitPrice({ price: 1, size: "1000item", currency: "USD" });
    expect(result.display).toMatchObject({ price: 0, formatted: "$0.001", unit_price_exact: "1/1000", display_precision: 4 });
    expect(result.accounting_precision).toBe(2);
    expect(unitPrice({ price: 1, size: "3item", currency: "JPY" }).display.unit_price_exact).toBe("1/3");
    const huge = unitPrice({ currency: "KWD", price: "0.001", size: "1000000x1000000000TiB", per: "B" });
    expect(huge.requested.formatted).toMatch(/[1-9]/);
  });
  it("separates free prices and distinguishes tolerance from exact equality independently of per", () => {
    const paid = { price: 1, size: "10000000kg" };
    for (const per of ["mg", "kg", "t"]) {
      const zero = compare({ per, offers: [{ ...pack, price: 0 }, paid] });
      expect(zero).toMatchObject({ cheapest: ["A"], same_price: false, exact_tie: false, within_tolerance: false });
      expect(zero.offers.map(o => o.rank)).toEqual([1, 2]);
      const close = compare({ per, offers: [paid, { ...paid, price: 2 }] });
      expect(close).toMatchObject({ same_price: true, exact_tie: false, within_tolerance: true });
      expect(close.verdict).toContain("tolerance");
      expect(compare({ per, ...pair })).toMatchObject({ same_price: true, exact_tie: true, within_tolerance: true });
    }
  });
  it("applies optional cash rounding to the basket after tax and accounting", async () => {
    const settings = { currency: "USD", cash_increment: "0.05" };
    const price = unitPrice({ ...settings, price: "0.49", size: "1item", qty: 2, tax: 5 });
    expect(price).toMatchObject({ accounting_total_exact: "1.03", cash_adjustment_exact: "0.02", total_exact: "1.05", effective_price_per_pack_exact: "21/40" });
    expect(unitPrice({ price: "0.05", size: "1item", cash_increment: "0.10" }).total_exact).toBe("0.10");
    const cash = { price: "1.02", size: "1kg" };
    const comparison = await post("/v1/compare?cash_increment=0.05", { offers: [pack, cash] });
    expect(await comparison.json()).toMatchObject({ exact_tie: true });
    const others = await post("/v1/unit-price", [{ ...cash, ...settings }, cash]);
    expect(await others.json()).toMatchObject({ results: [{ total_exact: "1.00" }, { total_exact: "1.02" }] });
    expect(await (await app.request("/v1/deal?deal=pct:0&price=1.02&cash_increment=0.05")).json()).toMatchObject({ total_exact: "1.00", cash_adjustment_exact: "-0.02" });
    expect(await (await app.request("/v1/shrink?old_price=1&new_price=1.02&old_size=1kg&new_size=1kg&cash_increment=0.05")).json()).toMatchObject({ unit_price_change_percent: 0 });
    expect(() => shrink({ ...settings, old_price: "0.01", new_price: 1, old_size: "1kg", new_size: "1kg" })).toThrow();
  });
  it.each(["0", "-1", "0.001", "abc"])("rejects invalid cash increments %s", async step => {
    expect((await app.request("/v1/unit-price?price=3&size=1kg&currency=USD&cash_increment=" + step)).status).toBe(step === "abc" ? 400 : 422);
  });
});

describe("release boundaries", () => {
  it("keeps the maximum comparison batch and bounds aggregate work before calculation", async () => {
    expect((await post("/v1/compare", Array(10).fill(pair))).status).toBe(200);
    expect((await post("/v1/compare", [{ offers: Array(20).fill(pack) }])).status).toBe(200);
    for (const [path, body] of [
      ["/v1/compare", Array(11).fill(pair)], ["/v1/compare", [{ offers: Array(19).fill(pack) }, pair]],
      ["/v1/compare", Array(100).fill({ offers: Array(20).fill(pack) })],
      ["/v1/unit-price", Array(13).fill(pack)], ["/v1/unit-price", Array(101).fill(pack)],
    ] as const) {
      const response = await post(path, body);
      expect(response.status).toBe(422);
      expect(response.headers.get("Cache-Control")).toBe("no-store");
      expect(await response.json()).toMatchObject({ error: { code: "WORK_LIMIT_EXCEEDED" } });
    }
  });
  it("hides internal failures and preserves CORS and no-store on every error", async () => {
    const error = vi.spyOn(Intl, "DisplayNames").mockImplementationOnce(function () { throw new Error("private details"); });
    let internal;
    try { internal = await app.request("/v1/regions?pretty=1"); }
    finally { error.mockRestore(); }
    const cases = [
      [400, await app.request("/v1/regions?pretty=no")],
      [404, await app.request("/missing")],
      [405, await app.request("/v1/health", { method: "PUT" })],
      [413, await app.request("/v1/compare", { method: "POST", body: "x".repeat(102401) })],
      [422, await app.request("/v1/shrink?old_size=1g&new_size=1l&old_price=1&new_price=1")],
      [429, await app.request("/v1/shrink", {}, { RATE_LIMITER: { limit: async () => ({ success: false }) } })],
      [500, internal],
    ] as const;
    const responses = openapi.paths["/v1/shrink"].get.responses;
    for (const [code, response] of cases) {
      expect(response.status).toBe(code);
      expect(response.headers.get("Cache-Control")).toBe("no-store");
      expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
      const docs = code === 413 ? openapi.paths["/v1/compare"].post.responses["413"] : responses[code]!;
      const key = docs.$ref.split("/").pop()! as keyof typeof openapi.components.responses;
      expect(await response.json()).toEqual(openapi.components.responses[key].content["application/json"].example);
    }
  });
  it("uses hashes of the served inline script and stylesheet", async () => {
    const headers = (await app.request("/")).headers;
    expect(headers.get("Permissions-Policy")).toContain("camera=()");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("Referrer-Policy")).toBe("no-referrer");
    const policy = headers.get("Content-Security-Policy")!;
    for (const directive of ["frame-ancestors 'none'", "base-uri 'none'", "default-src 'none'"]) expect(policy).toContain(directive);
    expect(policy).not.toMatch(/unsafe-inline|unsafe-eval/);
    for (const tag of ["style", "script"]) {
      const content = page.split("<" + tag + ">")[1].split("</" + tag + ">")[0];
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(content));
      expect(policy).toContain(tag + "-src 'sha256-" + btoa(String.fromCharCode(...new Uint8Array(digest))) + "'");
    }
  });
  it("never mirrors input into the URL and copies a fragment only after confirmation", async () => {
    const script = page.split("<script>")[1].split("</script>")[0];
    expect(script).not.toContain("searchParams.set");
    expect(script.match(/history\.replaceState\(.+\)/g)).toEqual(["history.replaceState(null, '', location.pathname)"]);
    expect(script).not.toMatch(/applyState\(JSON.parse\(saved\)\)\) submit/);
    expect((await app.request("/?state=private")).headers.get("Cache-Control")).toBe("no-store");
    const start = script.indexOf("const shareStatus");
    const listener = script.slice(start, script.indexOf("function applyState", start));
    let click!: () => Promise<void>;
    const writeText = vi.fn();
    const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValue(true);
    const document = { getElementById: () => ({ addEventListener: (_: string, f: typeof click) => { click = f; } }) };
    const state = { label: "Private / ราคาพิเศษ", price: "1.02" };
    new Function("document", "location", "form", "navigator", "state", "confirm", listener)(
      document, new URL("https://example.test/?state=old"), { querySelector: () => null }, { clipboard: { writeText } }, () => state, confirm);
    await click();
    expect(writeText).not.toHaveBeenCalled();
    await click();
    const url = new URL(writeText.mock.calls[0][0]);
    expect(url.search).toBe("");
    expect(JSON.parse(new URLSearchParams(url.hash.slice(1)).get("state")!)).toEqual(state);
    state.label = "a".repeat(8192);
    await click();
    expect(writeText).toHaveBeenCalledTimes(1);
  });
  it("keeps migration guidance and spreadsheet examples current", () => {
    expect(readme).toContain("90 days");
    expect(readme).toContain("Sunset");
    expect(readme).toContain("/v2");
    expect(worksheets).toContain("20 offers");
    expect(worksheets).toContain("unit_price_exact");
  });
});

describe("documentation contracts", () => {
  it("declares the success cache policy, stable ids and repeated offer encoding", async () => {
    const ids = new Set<string>();
    for (const [path, entry] of Object.entries(openapi.paths)) {
      for (const [method, operation] of Object.entries(entry)) {
        if (!("parameters" in operation)) continue;
        expect(ids.has(operation.operationId)).toBe(false);
        ids.add(operation.operationId);
        const request = openapi["x-example-requests"][method.toUpperCase() + " " + path];
        const response = method === "post" ? await post(path, request.body) : await app.request(request.path);
        expect(response.headers.get("Cache-Control")).toBe(operation.responses["200"].headers["Cache-Control"].schema.const);
      }
    }
    expect(openapi.paths["/v1/compare"].get.parameters[0]).toMatchObject({ name: "offer", style: "form", explode: true });
  });
  it("documents the different limits and body combinations for prices and offers", async () => {
    const { PriceInput, OfferInput, CompareInput } = openapi.components.schemas;
    expect(PriceInput.not.required).toEqual(["qty", "min_qty"]);
    expect(OfferInput.not.required).toEqual(["qty", "min_qty"]);
    expect(OfferInput.then.required).toEqual(["unit"]);
    expect(CompareInput.properties).toHaveProperty("cash_increment");
    expect(OfferInput.properties).not.toHaveProperty("cash_increment");
    for (const [path, limit] of [["/v1/unit-price", 12], ["/v1/compare", 10]] as const) {
      const schema = openapi.paths[path].post.requestBody.content["application/json"].schema;
      expect(schema.oneOf[1]).toMatchObject({ minItems: 1, maxItems: limit });
      for (const invalid of [{ ...pack, qty: 1, min_qty: 2 }, { ...pack, qty: null }, { ...pack, count: 2 },
        { ...pack, unit: null }, { price: 1, size: "6x330" }, { price: 1, unit: "kg", quantity: "0" }]) {
        const res = await post(path, path === "/v1/compare" ? { offers: [invalid, pack] } : invalid);
        expect(res.status).toBe("quantity" in invalid ? 422 : 400);
      }
    }
    const input = { price: "1", quantity: "1.5", count: "2", unit: "kg", qty: "3" };
    expect((await post("/v1/unit-price", input)).status).toBe(200);
    expect((await post("/v1/compare", { offers: [input, pack] })).status).toBe(200);
  });
  it("keeps reference lists in the browser within the active runtime's support", async () => {
    const config = JSON.parse(page.split('<script id="tool-data" type="application/json">')[1].split("</script>")[0]);
    const catalog = await (await app.request("/v1/locales")).json() as { locales: { tag: string }[] };
    expect(config.localeTags).toEqual(catalog.locales.map(({ tag }) => tag));
    expect(page).toContain("serverCurrencies.has(code)");
  });
  it("exercises the spreadsheet function with a real comparison", async () => {
    const offers = [{ price: 3, size: "750g" }, { price: 3.8, size: "1kg" }];
    const response = await (await post("/v1/compare", { offers })).text();
    const script = worksheets.split("```js\n")[1].split("```")[0];
    const fetch = vi.fn(() => ({ getResponseCode: () => 200, getContentText: () => response }));
    const run = new Function("UrlFetchApp", script + "\nreturn UNITPRICE_COMPARE(3, '750g', 3.8, '1kg');");
    expect(run({ fetch })).toEqual([["B is 5% cheaper per kg than A.", "4", "19/5", "kg", 2, 1]]);
    expect(fetch).toHaveBeenCalledWith(openapi.servers[0].url + "/v1/compare", expect.objectContaining({ payload: JSON.stringify({ offers }) }));
  });
  it("executes the standalone browser example against the app", async () => {
    const fields = new Map([...browser.matchAll(/<input id="([^"]+)" value="([^"]+)"/g)].map(([, id, value]) => [id, { value }]));
    const answer = { textContent: "" };
    let run!: (event: { preventDefault(): void }) => Promise<void>;
    const document = {
      querySelector: () => ({ addEventListener: (_: string, callback: typeof run) => { run = callback; } }),
      getElementById: (id: string) => id === "answer" ? answer : fields.get(id) ?? {},
    };
    new Function("document", "fetch", browser.split("<script>")[1].split("</script>")[0])(document, app.request);
    await run({ preventDefault() {} });
    expect(answer.textContent).toBe("B is 5% cheaper per kg than A.");
  });
});
