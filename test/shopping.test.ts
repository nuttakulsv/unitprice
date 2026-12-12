import { describe, expect, it } from "vitest";
import app from "../src/index.ts";
import { compare } from "../src/lib/pricing.ts";

function post(body: unknown, query = "") {
  return app.request("/v1/compare" + query, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
}

describe("numbers on shelf labels", () => {
  it.each([
    ["1.234,56", 1234.56], ["1 234,56", 1234.56], ["1\u202f234,56", 1234.56],
    ["1\u00a0234,56", 1234.56], ["1'234.56", 1234.56], ["1’234.56", 1234.56],
    ["1,00,000.50", 100000.5], ["1,234,567.89", 1234567.89], ["١٬٢٣٤٫٥٦", 1234.56],
    ["۱۲٫۵۰", 12.5], ["१२.५०", 12.5], ["১২.৫০", 12.5], ["๑๒.๕๐", 12.5], ["１２．５０", 12.5],
  ] as const)("reads %s as both a price and a size", async (text, expected) => {
    const response = await app.request("/v1/unit-price?" + new URLSearchParams({ price: text, size: text + "g" }));
    expect(await response.json()).toMatchObject({ original_price: expected, total_base: expected, price_per_base_exact: "1" });
  });

  it("chooses a reading by locale and lists both readings only for an implicit locale", async () => {
    for (const [text, english, german] of [["1,234", 1234, 1.234], ["1.234", 1.234, 1234]] as const) {
      const query = "/v1/unit-price?currency=KWD&price=" + text + "&quantity=" + text + "&unit=g";
      const data = await (await app.request(query)).json() as { warnings: string[] };
      expect(data).toMatchObject({ original_price: english, size_per_item: english });
      expect(data.warnings).toHaveLength(2);
      for (const warning of data.warnings) {
        expect(warning).toContain("read as " + english + ".");
        expect(warning).toContain("other reading is " + german + ".");
      }
      for (const [locale, expected] of [["de-DE", german], ["en", english]] as const) {
        const explicit = await (await app.request(query + "&locale=" + locale)).json();
        expect(explicit).toMatchObject({ original_price: expected, size_per_item: expected });
        expect(explicit).not.toHaveProperty("warnings");
      }
    }
  });

  it("applies the locale across operations and leaves JSON numbers and deal syntax alone", async () => {
    const shrink = await app.request("/v1/shrink?locale=de&old_price=1,50&old_size=1,500kg&new_price=1,50&new_size=1kg");
    expect(await shrink.json()).toMatchObject({ unit_price_change_percent: 50 });
    const deal = await app.request("/v1/deal?locale=de&currency=KWD&price=2,50&deal=off:1.000");
    expect(await deal.json()).toMatchObject({ total: 1.5 });
    const mixed = await post({ currency: "KWD", locale: "de", offers: [
      { price: 1.234, quantity: 1.234, unit: "kg" }, { price: "1,234", size: "1,234kg" },
    ] });
    expect(await mixed.json()).toMatchObject({ exact_tie: true, warnings: [],
      offers: [{ original_price: 1.234, total_base: 1234 }, { original_price: 1.234, total_base: 1234 }] });
  });

  it.each(["1,2,3", "1.23.45", "1'23.45", "1,23 456", "1٫2٫3", "1,00,0.00", "1 23,00"])("rejects malformed grouping in %s", async text => {
    const response = await app.request("/v1/unit-price?" + new URLSearchParams({ price: text, size: "1kg" }));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: { pointer: "price" } });
  });
});

describe("multipacks", () => {
  it.each([
    ["6 x 500 g", 6, 500], ["500g x 6", 6, 500], ["6 × 500 ml", 6, 500],
    ["2 packs of 12 × 330 ml", 24, 330], ["12-pack 330ml", 12, 330], ["330 ml × 12 × 2", 24, 330],
    ["lot de 6 × 500 ml", 6, 500], ["6本入り 500ml", 6, 500], ["2 paquets de 12 × 330 ml", 24, 330], ["2 paquetes de 12 × 330 ml", 24, 330],
    ["2 Packungen zu 12 × 330 ml", 24, 330], ["2 pacotes de 12 × 330 ml", 24, 330],
    ["500克×6袋", 6, 500], ["５００グラム×６", 6, 500], ["500그램 × 6개", 6, 500],
    ["2 แพ็กละ 12 × 330 มล.", 24, 330], ["٥٠٠ غرام × ٦", 6, 500],
    ["१२ पैक ३३० मिलीलीटर", 12, 330], ["500 грамм х 6", 6, 500], ["2 × 6 bottles × 330ml", 12, 330],
  ] as const)("reads %s", async (text, count, size) => {
    const response = await app.request("/v1/parse?" + new URLSearchParams({ text }));
    expect(await response.json()).toMatchObject({ count, size_per_item: size, total_base: count * size });
  });
  it("rejects two independent measures or a fractional pack count", async () => {
    for (const text of ["250g x 100ml", "500g × 1.5", "2x3x4x5x6x1g"]) {
      expect((await app.request("/v1/parse?" + new URLSearchParams({ text }))).ok).toBe(false);
    }
  });
});

describe("covering a shopping target", () => {
  const offers = [{ price: 3, size: "750g" }, { price: 4.5, size: "1.25kg" }];
  it("finds the mixed optimum while preserving unit rankings", async () => {
    const response = await app.request("/v1/compare?offer=3@750g&offer=4.50@1.25kg&need=2kg");
    expect(await response.json()).toMatchObject({
      cheapest: ["B"], need: { quantity: 2, unit: "kg", total_base: 2000, base_unit: "g" },
      offers: [
        { packs_needed: 3, total_cost: 9, leftover: 0.25, leftover_unit: "kg", rank: 2 },
        { packs_needed: 2, total_cost: 9, leftover: 0.5, leftover_unit: "kg", rank: 1 },
      ],
      cheapest_plan: { total_cost_exact: "7.50", total_cost: 7.5, packs_needed: 2, leftover: 0,
        purchases: [{ label: "A", packs: 1, total_cost: 3 }, { label: "B", packs: 1, total_cost: 4.5 }] },
    });
    const basic = compare({ offers });
    expect(basic).not.toHaveProperty("need");
    expect(basic).not.toHaveProperty("cheapest_plan");
    expect(basic.offers[0]).not.toHaveProperty("packs_needed");
  });
  it("reprices the purchase with promotions, tax and cash increments", async () => {
    const result = await post({ need: "3 items", tax: 10, cash_increment: "0.05", offers: [
      { price: 1.02, size: "1 item", deal: "bxgy:2,1", qty: 1 }, { price: 3, size: "3 items" },
    ] });
    expect(await result.json()).toMatchObject({
      cheapest_plan: { total_cost_exact: "2.25", purchases: [{ label: "A", packs: 3 }] },
    });
    const larger = compare({ need: "2kg", offers: [{ price: 5, size: "1kg", deal: "multi:3,6" }, offers[1]] });
    expect(larger.cheapest_plan).toMatchObject({ total_cost: 6, packs_needed: 3, leftover: 1 });
  });
  it("breaks cost ties by excess, then number of packs", () => {
    const result = compare({ need: "6GB", offers: [
      { price: 6, size: "7GB" }, { price: 2, size: "2GB" }, { price: 3, size: "3GB" },
    ] });
    expect(result.cheapest_plan).toMatchObject({ leftover: 0, packs_needed: 2, purchases: [{ label: "C" }] });
  });
  it("normalizes volume through density and returns leftover in the target unit", () => {
    const result = compare({ need: "1.5 L", density: 2, offers: [{ price: 3, size: "2kg" }, { price: 2, size: "600ml" }] });
    expect(result.cheapest_plan).toMatchObject({ total_cost: 5, leftover: 0.1, leftover_unit: "l" });
  });
  it("accepts shared localized needs in POST batches", async () => {
    const result = await post([{ offers }, { offers }], "?need=2,000kg&locale=de-DE");
    const job = { cheapest_plan: { total_cost: 7.5 }, need: { quantity: 2 } };
    expect(await result.json()).toMatchObject({ results: [job, job] });
  });
  it("rejects incompatible needs and bounds both search dimensions across the request", async () => {
    const basic = [{ price: 1, size: "1kg" }, { price: 2, size: "1kg" }];
    const job = { offers: basic, need: "32kg" };
    expect((await post([job, job])).status).toBe(200);
    expect((await post({ offers: Array(21).fill(basic[0]) })).status).toBe(422);
    expect((await post({ offers, need: "1GB" })).status).toBe(422);
    for (const [body, pointer] of [
      [[job, { ...job, need: "33kg" }], "/1/need"],
      [{ offers: basic, need: "65kg" }, "/need"],
      [{ offers: ["1kg", "1.001kg", "1.002kg"].map(size => ({ size, price: 0 })), need: "23kg" }, "/need"],
    ] as const) {
      const response = await post(body);
      expect(response.status).toBe(422);
      expect(await response.json()).toMatchObject({ error: { code: "WORK_LIMIT_EXCEEDED", pointer } });
    }
  });
  it("matches exhaustive integer searches including free offers and fractional pack sizes", () => {
    for (let i = 1; i <= 48; i++) {
      const target = i % 10 + 1;
      const sizes = [i % 4 + 1, (i * 3) % 5 + 1, (i * 7) % 9 + 1];
      const prices = [i % 7, i % 3, i % 5];
      const result = compare({ need: target + "g", offers: sizes.map((size, j) => ({ price: prices[j], size: size / 2 + "g" })) });
      const candidates = [];
      for (let a = 0; a <= Math.ceil(2 * target / sizes[0]); a++) {
        for (let b = 0; b <= Math.ceil(2 * target / sizes[1]); b++) {
          const c = Math.max(0, Math.ceil((2 * target - a * sizes[0] - b * sizes[1]) / sizes[2]));
          const total_cost = a * prices[0] + b * prices[1] + c * prices[2];
          const leftover = (a * sizes[0] + b * sizes[1] + c * sizes[2]) / 2 - target;
          candidates.push({ total_cost, leftover, packs_needed: a + b + c });
        }
      }
      candidates.sort((a, b) => a.total_cost - b.total_cost || a.leftover - b.leftover || a.packs_needed - b.packs_needed);
      expect(result.cheapest_plan).toMatchObject(candidates[0]);
    }
  });
});
