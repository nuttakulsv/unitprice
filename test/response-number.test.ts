import { describe, expect, it } from "vitest";
import { Fraction } from "../src/lib/fraction.ts";
import { responseNumber } from "../src/lib/response-number.ts";
import { formatOptions } from "../src/lib/format.ts";
import { compare, shrink, unitPrice } from "../src/lib/pricing.ts";
import app from "../src/index.ts";
import { openapi } from "../src/openapi.ts";

function scanNumbers(value: unknown, path = "response"): void {
  if (typeof value === "number") {
    const significant = String(value).split(/[eE]/)[0].replace(/[-.]/g, "").replace(/^0+|0+$/g, "");
    expect(Number.isFinite(value), path).toBe(true);
    expect(significant.length, `${path}: ${value}`).toBeLessThanOrEqual(10);
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => scanNumbers(item, `${path}[${index}]`));
  } else if (value !== null && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) scanNumbers(item, `${path}.${key}`);
  }
}

describe("response rounding", () => {
  it.each([
    ["1.6666666666666667", "pack-price", 1.67],
    ["6.666666666666667", "unit-price", 6.6667],
    ["11.11111111111111", "percent", 11.11],
    ["-11.115", "percent", -11.12],
    ["0", "quantity", 0],
    ["-0.00001", "percent", 0],
    ["1.234949999999", "unit-price", 1.2349],
    ["9.9999999995", "quantity", 10],
    ["123456789.94999", "quantity", 123456789.9],
    ["12345678905", "quantity", 12345678910],
    ["-12345678905", "quantity", -12345678910],
    ["0.000000000012345678905", "quantity", 1.234567891e-11],
    ["999999999999999999.99", "pack-price", 1e18],
  ] as const)("rounds %s as %s", (value, kind, expected) => {
    const actual = responseNumber(Fraction.of(value), kind);
    expect(actual).toBe(expected);
    expect(Object.is(actual, -0)).toBe(false);
    scanNumbers(actual);
  });
  it.each([["USD", "1.005", 1.01], ["JPY", "1.5", 2], ["KWD", "1.2345", 1.235]])("uses %s minor units", (currency, input, expected) => {
    for (const kind of ["pack-price", "unit-price"] as const) {
      expect(responseNumber(Fraction.of(input), kind, formatOptions({ currency }))).toBe(expected);
    }
  });
  it("rounds exact fractions rather than their floating-point approximations", () => {
    expect(responseNumber(new Fraction(1n, 3n))).toBe(0.3333333333);
    expect(responseNumber(Fraction.of("1.005"), "pack-price")).toBe(1.01);
  });
  it("keeps tiny quantities while rounding tiny unit prices", () => {
    const tiny = new Fraction(1n, 3n * 10n ** 30n);
    expect(responseNumber(tiny)).toBe(3.333333333e-31);
    expect(responseNumber(tiny, "unit-price")).toBe(0);
  });
  it("calculates percentages from exact prices even when returned prices match", () => {
    const offers = [{ price: 1, size: "3item" }, { price: 1, size: "3.001item" }];
    const result = compare({ currency: "USD", offers });
    expect(result.offers.map(offer => offer.unit_price)).toEqual([0.33, 0.33]);
    expect(result.same_price).toBe(false);
    expect(result.cheapest).toEqual(["B"]);
    expect(result.offers[0].percent_above_cheapest).toBe(0.03);
  });
  it("returns the reviewer examples with bounded precision", () => {
    expect(compare({ offers: [{ price: 3, size: "750g" }, { price: 3.8, size: "1kg" }] }).offers[0].percent_above_cheapest).toBe(5.26);
    expect(unitPrice({ price: 2.5, size: "500g", deal: "bxgy:2,1", qty: 3 }).effective_price_per_pack).toBe(1.67);
    expect(shrink({ old_price: 3, old_size: "500g", new_price: 3, new_size: "450g" })).toMatchObject({ new_unit_price: 6.6667, unit_price_change_percent: 11.11, formatted_new_unit_price: "6.6667" });
  });
});

const requests: Record<string, string> = {
  "/v1/parse": "/v1/parse?text=1%2F3%20lb",
  "/v1/unit-price": "/v1/unit-price?price=2.5&size=6x330ml&deal=bxgy:2,1&qty=3",
  "/v1/compare": "/v1/compare?offer=3@750g&offer=3.80@1kg&per=lb",
  "/v1/deal": "/v1/deal?price=2.5&deal=bxgy:2,1&qty=3",
  "/v1/convert": "/v1/convert?value=999999999.999999999&from=ml&to=gallon_us",
  "/v1/shrink": "/v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g",
};

describe("numeric precision across endpoints", () => {
  for (const [path, entry] of Object.entries(openapi.paths)) {
    for (const method of Object.keys(entry).filter(method => method !== "options")) {
      it(`scans ${method.toUpperCase()} ${path}`, async () => {
        const response = method === "post"
          ? await app.request(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(path === "/v1/compare" ? { offers: [{ price: 3, size: "750g" }, { price: 3.8, size: "1kg" }] } : { price: 2.5, size: "6x330ml", deal: "bxgy:2,1", qty: 3 }) })
          : await app.request(requests[path] ?? path);
        expect(response.status).toBe(200);
        if (response.headers.get("Content-Type")?.startsWith("application/json")) scanNumbers(await response.json());
        else expect(["/", "/llms.txt"]).toContain(path);
      });
    }
  }
  it.each(["", "USD", "JPY", "KWD"])("scans money endpoints and batches with currency %s", async currency => {
    const suffix = currency ? `&currency=${currency}` : "";
    for (const path of [
      "/v1/unit-price?price=5&size=1%2F3lb&deal=bxgy:2,1&qty=3&per=oz",
      "/v1/compare?offer=3@750g&offer=4@999g",
      "/v1/compare?offer=3@1l&offer=4@800g&density=0.876543219",
      "/v1/deal?price=5&deal=bxgy:2,1&qty=3",
      "/v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g",
    ]) {
      const response = await app.request(path + suffix);
      expect(response.status).toBe(200);
      scanNumbers(await response.json());
    }
    for (const path of ["/v1/unit-price", "/v1/compare"]) {
      const job = path === "/v1/unit-price"
        ? { price: 999999999, size: "1/3lb", qty: 999999, ...(currency ? { currency } : {}) }
        : { offers: [{ price: 3, size: "1/3lb", deal: "bxgy:2,1", qty: 3 }, { price: 4, size: "4oz" }], ...(currency ? { currency } : {}) };
      for (const body of [job, [job, job]]) {
        const response = await app.request(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        expect(response.status).toBe(200);
        scanNumbers(await response.json());
      }
    }
  });
  it.each([
    "/v1/convert?value=0&from=lb&to=kg",
    "/v1/convert?value=0.000000001&from=mg&to=t",
    "/v1/convert?value=1000000000&from=t&to=mg",
    "/v1/parse?text=999999x999999999.999999999oz",
    "/v1/compare?offer=0@1kg&offer=1@1kg",
    "/v1/compare?offer=3@750g&offer=4@1kg&per=oz",
    "/v1/shrink?old_price=0.01&old_size=1000000000t&new_price=999999999.99&new_size=0.000000001mg",
  ])("scans edge cases for %s", async path => {
    const response = await app.request(path);
    expect(response.status).toBe(200);
    scanNumbers(await response.json());
  });
  it("keeps exact registry definitions available as strings", async () => {
    const response = await app.request("/v1/units?dimension=volume");
    const data = await response.json() as { units: { id: string; factor: number; factor_exact: string }[] };
    expect(data.units.find(unit => unit.id === "tsp")).toMatchObject({ factor: 4.928921594, factor_exact: "4.92892159375" });
    scanNumbers(data);
  });
});
