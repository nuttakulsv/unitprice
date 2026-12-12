import { describe, it, expect } from "vitest";
import app from "../src/index.ts";
import { openapi } from "../src/openapi.ts";
import readme from "../README.md?raw";

function post(path: string, body: unknown) {
  return app.request(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

const pack = { price: 2, size: "1kg" };
const catalogs = ["/v1/units", "/v1/currencies", "/v1/locales", "/v1/regions"];

describe("error locations and documentation", () => {
  it("points at the query parameter or the precise escaped JSON field", async () => {
    const cases = [
      [await app.request("/v1/compare?offer=1@1kg&offer=x@1kg"), "offer"],
      [await app.request("/v1/compare?offers=1@1kg"), "offers"],
      [await app.request("/v1/compare?offer=1@1kg&offer=2@1kg&need=1h"), "need"],
      [await post("/v1/compare", [{ offers: [pack, { ...pack, price: -1 }] }]), "/0/offers/1/price"],
      [await post("/v1/compare", { offers: [{ ...pack, "a~/b": 0 }, pack] }), "/offers/0/a~0~1b"],
      [await post("/v1/unit-price", [pack, null]), "/1"],
      [await post("/v1/unit-price", { pretty: 1 }), "/pretty"],
      [await post("/v1/compare?need=2h", { offers: [pack, pack] }), null],
      [await post("/v1/unit-price", []), ""],
      [await app.request("/missing"), null],
    ] as const;
    for (const [response, pointer] of cases) {
      expect(response.ok).toBe(false);
      expect(await response.json()).toEqual({ error: {
        code: expect.any(String), message: expect.any(String),
        field: response.status === 404 ? null : expect.any(String), pointer,
        docs: "https://unitprice.nuttakul-sv.workers.dev/#errors",
      } });
    }
  });

  it("replays the documented error examples", async () => {
    const cases = [
      ["MalformedJSON", 400, await app.request("/v1/compare", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{" })],
      ["LongURL", 413, await app.request("/v1/parse?text=" + "1".repeat(16384))],
      ["UnsupportedType", 415, await app.request("/v1/unit-price", { method: "POST", body: "text" })],
      ["UnsupportedCurrency", 422, await app.request("/v1/unit-price?price=1&size=1g&currency=ZZZ")],
      ["UnsupportedRegion", 422, await app.request("/v1/units?region=ZZ")],
      ["UnsupportedUnit", 422, await app.request("/v1/parse?text=1blah")],
      ["Comparison", 422, await app.request("/v1/compare?offer=1@1g&offer=2@3g&per=h")],
      ["Conversion", 422, await app.request("/v1/convert?value=1&from=m&to=h")],
      ["ComparisonLimit", 422, await post("/v1/compare", Array(11).fill({}))],
      ["PriceLimit", 422, await post("/v1/unit-price", Array(13).fill(pack))],
    ] as const;
    for (const [name, status, response] of cases) {
      expect(response.status, name).toBe(status);
      expect(response.headers.get("Cache-Control")).toBe("no-store");
      expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
      expect(await response.json()).toEqual(openapi.components.responses[name].content["application/json"].example);
    }
    const example = readme.split("## Errors")[1].split("```json")[1].split("```")[0];
    const response = await app.request("/v1/unit-price?price=1&quantity=0&unit=g");
    expect(await response.json()).toEqual(JSON.parse(example));
  });
});

describe("locale lookup", () => {
  it.each([...catalogs, "/v1/parse?text=1g", "/v1/unit-price?price=1&size=1g",
    "/v1/compare?offer=1@1g&offer=2@3g", "/v1/convert?value=1&from=m&to=cm",
    "/v1/deal?price=2&deal=pct:50", "/v1/shrink?old_size=1kg&new_size=1g&old_price=1&new_price=1"])("reports fallback for %s", async path => {
    for (const [tag, locale] of [["de-ZZ", "de"], ["zz-ZZ", "en"], ["x-store", "en"]]) {
      const response = await app.request(path + (path.includes("?") ? "&" : "?") + "locale=" + tag);
      expect(await response.json()).toMatchObject({ locale, locale_requested: tag });
    }
  });
  it.each([["zh-cmn-Hans-CN", "zh"], ["en-GB-oed", "en-GB"], ["i-klingon", "en"], ["zzzz", "en"]])("accepts BCP 47 forms outside Intl lookup: %s", async (locale, used) => {
    const response = await app.request("/v1/parse?text=1g&locale=" + locale);
    expect(await response.json()).toMatchObject({ locale: used, locale_requested: locale });
  });
  it.each(["th-TH-u-nu-thai", "ar-EG-u-nu-arab", "zh-CN-u-nu-hanidec"])("preserves currency symbols and samples for %s", async locale => {
    const response = await app.request("/v1/currencies?locale=" + locale);
    const data = await response.json() as { currencies: { code: string; sample: string; symbol: string }[] };
    for (const entry of data.currencies) {
      const formatter = new Intl.NumberFormat(locale, { style: "currency", currency: entry.code });
      expect(entry.sample).toBe(formatter.format(1234.5));
      expect(entry.symbol).toBe(formatter.formatToParts(1234.5).find(part => part.type === "currency")?.value);
    }
  });
  it("keeps supported locales unchanged and rejects malformed ones", async () => {
    const valid = await post("/v1/unit-price", { ...pack, locale: "fr-FR" });
    expect(await valid.json()).not.toHaveProperty("locale_requested");
    const invalid = await post("/v1/unit-price", { ...pack, locale: "fr_FR" });
    expect(invalid.status).toBe(400);
    expect(await invalid.json()).toMatchObject({ error: { pointer: "/locale" } });
  });
});

describe("public representations", () => {
  it.each(["/", "/openapi.json", "/llms.txt", ...catalogs])("hashes the exact bytes and revalidates %s", async path => {
    const res = await app.request(path);
    const digest = await crypto.subtle.digest("SHA-256", await res.arrayBuffer());
    const tag = '"' + btoa(String.fromCharCode(...new Uint8Array(digest))) + '"';
    expect(res.headers.get("ETag")).toBe(tag);
    expect(res.headers.get("Access-Control-Expose-Headers")).toContain("ETag");
    expect(res.headers.get("Cache-Control")).toMatch(/^public, max-age=\d+, stale-while-revalidate=\d+$/);
    for (const condition of [tag, '"other", W/' + tag, "*"]) {
      const fresh = await app.request(path, { headers: { "If-None-Match": condition } });
      expect(fresh.status).toBe(304);
      expect(await fresh.text()).toBe("");
      for (const key of ["Cache-Control", "ETag", "Access-Control-Allow-Origin"]) {
        expect(fresh.headers.get(key)).toBe(res.headers.get(key));
      }
    }
  });
  it("keeps formatting variants and private requests separate", async () => {
    const tag = (await app.request("/v1/units")).headers.get("ETag")!;
    for (const suffix of ["?pretty=1", "?locale=ja"]) {
      const other = await app.request("/v1/units" + suffix, { headers: { "If-None-Match": tag } });
      expect(other.status).toBe(200);
      expect(other.headers.get("ETag")).not.toBe(tag);
    }
    for (const path of ["/?state=legacy", "/v1/health", "/v1/parse?text=1g", "/missing"]) {
      const response = await app.request(path, { headers: { "If-None-Match": "*" } });
      expect(response.status).not.toBe(304);
      expect(response.headers.has("ETag")).toBe(false);
    }
  });
});

it("documents exactly the registered routes and resolves every local reference", () => {
  const routes = app.routes.filter(route => route.path !== "/*");
  expect(new Set(routes.map(route => route.path))).toEqual(new Set(Object.keys(openapi.paths)));
  const ids = new Set<string>();
  for (const [path, item] of Object.entries(openapi.paths)) {
    expect(Object.keys(item).sort()).toEqual(["options", ...routes.filter(r => r.path === path).map(r => r.method.toLowerCase())].sort());
    for (const operation of Object.values(item)) {
      expect(operation.summary).toBeTruthy();
      expect(operation.tags.length).toBeGreaterThan(0);
      expect(operation.operationId).toBeTruthy();
      expect(ids.has(operation.operationId)).toBe(false);
      ids.add(operation.operationId);
    }
  }
  function check(value: unknown) {
    if (!value || typeof value !== "object") return;
    if ("$ref" in value) {
      const ref = String(value.$ref);
      expect(ref).toMatch(/^#\//);
      let target: unknown = openapi;
      for (const key of ref.slice(2).split("/")) {
        target = (target as Record<string, unknown>)[key.replace(/~1/g, "/").replace(/~0/g, "~")];
        expect(target, ref).toBeDefined();
      }
    }
    Object.values(value).forEach(check);
  }
  check(openapi);
});

it("serves keyboard navigation, linked errors and reflow styles without scripts", async () => {
  const html = await (await app.request("/")).text();
  for (const part of ['href="#main"', "<header>", "<nav", '<main id="main"', "<footer>", 'id="errors"',
    ':focus-visible', 'min-height:24px', 'min-height:48px', 'prefers-reduced-motion:reduce', 'forced-colors:active',
    '@media(max-width:600px)', 'grid-template-columns:minmax(0,1fr)', 'overflow-wrap:anywhere',
    'aria-live="polite"', 'aria-live="assertive"', 'role="alert"', 'dir="auto"', 'id="need-unit"',
    "setAttribute('aria-describedby','form-error')", "setAttribute('aria-invalid','true')", "(control || errorBox).focus()"]) {
    expect(html.includes(part), part).toBe(true);
  }
  for (const [, id] of html.matchAll(/<(?:input|select)\b[^>]*\bid="([^"]+)"/g)) {
    expect(html.includes('for="' + id + '"'), id).toBe(true);
  }
});

it("isolates labels and switches the result direction for RTL locales", async () => {
  const html = await (await app.request("/")).text();
  const script = html.split("<script>")[1].split("</script>")[0];
  const isolated = new Function("document", script.slice(script.indexOf("function isolated("), script.indexOf("function cell(")) + "return isolated;")({ createElement: (tag: string) => ({ tag }) });
  expect(isolated("חלב ١٢")).toEqual({ tag: "bdi", dir: "auto", textContent: "חלב ١٢" });
  const direction = new Function("locale", "result", script.slice(script.indexOf("const tag = new Intl.Locale(locale.value)"), script.indexOf("warningList.replaceChildren();", script.indexOf("function render("))) + "return result.dir;");
  for (const value of ["ar-EG", "he-IL", "fa-IR", "ur-PK"]) expect(direction({ value }, {})).toBe("rtl");
  expect(direction({ value: "fr-FR" }, {})).toBe("ltr");
});

it("focuses and describes the failing offer input and clears invalid state after edits", async () => {
  const html = await (await app.request("/")).text();
  const script = html.split("<script>")[1].split("</script>")[0];
  const errorBox = { textContent: "" };
  const attributes = new Map<string, string>();
  let focused = false;
  const control = {
    labels: [{ textContent: "Size" }],
    focus() { focused = true; },
    setAttribute: (key: string, value: string) => attributes.set(key, value),
    removeAttribute: (key: string) => attributes.delete(key),
  };
  const handlers = new Function("document", "form", "answer", "allRows", "field",
    script.slice(script.indexOf("const errorBox ="), script.indexOf("function render(")) +
    "return { showError, clearError, invalidControl };")(
      { getElementById: () => errorBox }, { querySelectorAll: () => [control] }, {},
      () => [{}, { size: control }], (row: Record<string, unknown>, key: string) => row[key]);
  handlers.showError("Enter a positive quantity.", handlers.invalidControl("/offers/1/quantity"));
  expect(focused).toBe(true);
  expect(attributes.get("aria-invalid")).toBe("true");
  expect(attributes.get("aria-describedby")).toBe("form-error");
  expect(errorBox.textContent).toContain("Size");
  handlers.clearError();
  expect(attributes.size).toBe(0);
  expect(errorBox.textContent).toBe("");
});

it("maintains at least 4.5 to 1 text contrast in both color schemes", async () => {
  const html = await (await app.request("/")).text();
  const themes = [...html.matchAll(/:root\{([^}]+)\}/g)];
  expect(themes).toHaveLength(2);
  for (const [, theme] of themes) {
    const colors = Object.fromEntries([...theme.matchAll(/--([\w-]+):#([a-f0-9]+)/g)].map(([, key, hex]) => [key, hex]));
    function luminance(name: string) {
      const hex = colors[name].length === 3 ? colors[name].replace(/./g, "$&$&") : colors[name];
      const [r, g, b] = hex.match(/../g)!.map((value: string) => {
        const channel = parseInt(value, 16) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    const pairs = ["card", "bg", "soft", "code"].flatMap(bg => ["text", "muted", "accent"].map(fg => [fg, bg]));
    for (const [fg, bg] of [...pairs, ["accent-text", "accent"]]) {
      const first = luminance(fg), second = luminance(bg);
      expect((Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05), fg + " on " + bg).toBeGreaterThanOrEqual(4.5);
    }
  }
});
