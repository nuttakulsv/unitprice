import { describe, expect, it } from "vitest";
import { decimal, Fraction, integer } from "../src/lib/fraction.ts";
import { aliasIndex, aliasRules, factor, getUnit, normalizeAlias, registry, units, validateRegistry } from "../src/lib/units.ts";
import { makePack, packJSON, parsePack } from "../src/lib/parse.ts";
import { applyDeal } from "../src/lib/deals.ts";
import { formatOptions } from "../src/lib/format.ts";
import { compare, convert, shrink, unitPrice } from "../src/lib/pricing.ts";

describe("exact arithmetic", () => {
  it("keeps decimal equality exact", () => {
    expect(Fraction.of("0.1").add(Fraction.of("0.2")).cmp(Fraction.of("0.3"))).toBe(0);
    expect(Fraction.of(3).div(Fraction.of(750)).cmp(Fraction.of(4).div(Fraction.of(1000)))).toBe(0);
    expect(new Fraction(-2n, -4n).number()).toBe(0.5);
    expect(() => new Fraction(1n, 0n)).toThrow();
    expect(Fraction.of("-0.004").fixed(2)).toBe("0.00");
    expect(Fraction.of("-1.005").fixed(2)).toBe("-1.01");
  });
  it.each([["1.005", 2, 1.01], ["-1.005", 2, -1.01], ["2.5", 0, 3], ["0.0005", 3, 0.001], ["1.0049", 2, 1]])("rounds %s half up", (input, digits, result) => {
    expect(Fraction.of(input).round(digits).number()).toBe(result);
  });
  it.each(["-1", "NaN", "Infinity", "1e3", "1,000", " 2", ".5", "2.", "1000000001", "0.0000000001", "1".repeat(100), null, true, {}, []])("rejects invalid decimal %j", value => expect(() => decimal(value, "value")).toThrow());
  it("validates zero and integer bounds", () => {
    expect(decimal(0, "x").number()).toBe(0);
    expect(() => decimal(0, "x", { positive: true })).toThrow();
    expect(() => integer("1.5", "x")).toThrow();
    expect(() => integer(1000001, "x")).toThrow();
    expect(integer(1000000, "x")).toBe(1000000);
  });
});

describe("units", () => {
  it("has positive exact factors and declared rules for shared aliases", () => {
    expect(() => validateRegistry()).not.toThrow();
    for (const unit of units) {
      expect(factor(unit).n).toBeGreaterThan(0n);
      for (const alias of [unit.id, ...unit.aliases]) {
        const key = normalizeAlias(alias);
        if (aliasIndex.get(key)!.length > 1) expect(aliasRules.has(key), alias).toBe(true);
        else expect(getUnit(alias).id).toBe(unit.id);
      }
    }
  });
  it.each([["Gr", "g"], ["L", "l"], ["litres", "l"], ["fl oz", "fl_oz_us"], ["  sq   ft ", "ft2"], ["pcs", "item"], ["loads", "wash"]])("resolves %s", (input, result) => expect(getUnit(input).id).toBe(result));
  it.each([["pint", "pint_us"], ["quart", "quart_us"], ["gallon", "gallon_us"], ["ton", "t"]])("uses the documented default for %s", (value, id) => expect(getUnit(value).id).toBe(id));
  it.each(["unknown", "", 7])("rejects unknown units %j", value => expect(() => getUnit(value)).toThrow());
  it("filters registry and retains exact factors", () => {
    expect(registry("mass").units.every(unit => unit.dimension === "mass")).toBe(true);
    expect(registry().units.find(unit => unit.id === "lb")?.factor_exact).toBe("453.59237");
    expect(() => registry("weight")).toThrow();
  });
  it.each([
    ["lb", "oz", 1, 16], ["gallon_us", "fl_oz_us", 1, 128], ["gallon_uk", "fl_oz_uk", 1, 160],
    ["cup_us", "tbsp", 1, 16], ["tbsp", "tsp", 1, 3], ["ft", "in", 1, 12], ["ft2", "in2", 1, 144],
    ["pair", "item", 1, 2], ["dozen", "item", 1, 12], ["score", "item", 1, 20], ["t", "kg", 1, 1000],
    ["m3", "l", 1, 1000], ["mg", "g", 1, 0.001], ["st", "lb", 1, 14],
  ])("converts exact definitions %s to %s", (from, to, value, result) => expect(convert({ value, from, to }).result).toBe(result));
  it("handles zero and huge conversions", () => {
    expect(convert({ value: 0, from: "lb", to: "kg" }).result).toBe(0);
    expect(convert({ value: 1e9, from: "t", to: "mg" }).result).toBe(1e18);
    expect(() => convert({ value: -1, from: "g", to: "kg" })).toThrow();
    expect(() => convert({ value: 1, from: "g", to: "ml" })).toThrow();
  });
});

describe("pack parser", () => {
  it.each([
    ["500g", 1, 500, "g", 500], ["1.5 L", 1, 1.5, "l", 1500],
    ["6 x 330 ml", 6, 330, "ml", 1980], ["6x330ml", 6, 330, "ml", 1980],
    ["2 x 6 x 330 ml", 12, 330, "ml", 3960], ["12 pack", 1, 12, "item", 12],
    ["2 lb 4 oz", 1, 2.25, "lb", 1020.582833], ["1,5 kg", 1, 1.5, "kg", 1500],
    ["1 1/2 lb", 1, 1.5, "lb", 680.388555], ["24 rolls", 1, 24, "roll", 24],
    ["3 m", 1, 3, "m", 3], ["10 sq ft", 1, 10, "ft2", 0.9290304],
    ["2×3×4×5×1g", 120, 1, "g", 120], ["1/2 kg", 1, 0.5, "kg", 500],
    ["1,500 kg", 1, 1500, "kg", 1500000], ["1 000g", 1, 1000, "g", 1000], ["1,000,000g", 1, 1000000, "g", 1000000], ["2 FL OZ", 1, 2, "fl_oz_us", 59.14705913],
    ["0 lb 4 oz", 1, 0.25, "lb", 113.3980925], ["2 lb 0 oz", 1, 2, "lb", 907.18474],
  ])("parses %s", (text, count, size, unit, total) => expect(packJSON(parsePack(text))).toMatchObject({ count, size_per_item: size, unit, total_base: total }));
  it.each(["", "500", "g", "0g", "-1g", "1 furlong", "1 00g", "1,00,00g", "1.5.2g", "six eggs", "6x", "0x1g", "1.5x1g", "1000001x1g", "1000x1001x1g", "2x2x2x2x2x1g", "1/0 lb", "0/2 lb", "2/1 lb", "1e3g", "1000000001g", "1000000000 1/2 lb", "1000000000 lb 4 oz", "0 lb 0 oz", "1".repeat(201)])("rejects %s", text => expect(() => parsePack(text)).toThrow());
  it("supports explicit quantities and forbids conflicts", () => {
    expect(packJSON(makePack("330", "ml", 6)).total_base).toBe(1980);
    expect(() => makePack(0, "ml")).toThrow();
    expect(() => unitPrice({ price: 3, size: "1kg", count: 2 })).toThrow();
  });
});

describe("deals", () => {
  const options = formatOptions({});
  const deal = (price: string, input: string | undefined, qty: number) => applyDeal(Fraction.of(price), input, qty, options).json;
  it.each([
    ["2.5", "pct:20", 3, 6], ["2.5", "off:1.50", 3, 3], ["2.5", "bxgy:2,1", 1, 2.5],
    ["2.5", "bxgy:2,1", 2, 5], ["2.5", "bxgy:2,1", 3, 5], ["2.5", "bxgy:2,1", 4, 7.5],
    ["2.5", "bxgy:2,1", 6, 10], ["2.5", "bxgy:2,2", 3, 5], ["4", "multi:3,10", 7, 24],
    ["4", "multi:3,10", 2, 8], ["2.5", "nth:2,50", 3, 6.25], ["2.5", "nth:2,50", 4, 7.5],
    ["0.05", "pct:10", 3, 0.14], ["3", "pct:100", 1, 0], ["3", "pct:0", 1, 3], ["0", "off:0", 1, 0],
    ["1000000000", undefined, 1000000, 1e15],
  ])("prices %s with %s at qty %s", (price, input, qty, total) => expect(deal(price, input, qty).total).toBe(total));
  it("rounds the response without rounding the effective price used for calculations", () => {
    const result = applyDeal(Fraction.of("2.5"), "bxgy:2,1", 3, options);
    expect(result.effective.cmp(new Fraction(5n, 3n))).toBe(0);
    expect(result.json.effective_price_per_pack).toBe(1.67);
    expect(unitPrice({ price: 2.5, size: "500g", deal: "bxgy:2,1", qty: 3 }).display.price).toBe(3.3333);
  });
  it.each(["pct:101", "pct:-1", "off:3", "bxgy:0,1", "bxgy:1,0", "bxgy:2,1001", "multi:0,10", "multi:3,-1", "nth:1,50", "nth:2,101", "foo:1,2", "pct:1,2", "pct:", "pct:2:3", "off:0.001", "nth:2", "pct:NaN"]) ("rejects %s", value => expect(() => deal("2.5", value, 3)).toThrow());
  it("respects currency minor units", () => {
    expect(applyDeal(Fraction.of(5), "pct:50", 1, formatOptions({ currency: "JPY" })).json.total).toBe(3);
    expect(applyDeal(Fraction.of("0.005"), "pct:10", 1, formatOptions({ currency: "KWD" })).json.total).toBe(0.005);
  });
});

describe("pricing and formatting", () => {
  it("returns conventional, 100-unit and requested rates", () => {
    const value = unitPrice({ price: "3", size: "750g", per: "lb", currency: "USD" });
    expect(value.price_per_base).toBe(0);
    expect(value.display).toMatchObject({ unit: "kg", quantity: 1, price: 4, formatted: "$4.00" });
    expect(value.per_100?.price).toBe(0.4);
    expect(value.requested.price).toBe(1.81);
    expect(unitPrice({ price: 4, size: "2L" }).per_100?.price).toBe(0.2);
    expect(unitPrice({ price: 4, size: "2m" }).display.price).toBe(2);
    expect(unitPrice({ price: 4, size: "2m2" }).display.price).toBe(2);
  });
  it("prices purchased multipacks with deals", () => {
    const value = unitPrice({ price: 2.5, size: "6x330ml", deal: "bxgy:2,1", min_qty: 3 });
    expect(value.total).toBe(5);
    expect(value.price_per_base).toBe(0.0008);
    expect(value.display.price).toBe(0.8418);
  });
  it("formats unusual locales and currencies", () => {
    expect(unitPrice({ price: 100, size: "1kg", currency: "JPY", locale: "ja-JP" }).display.formatted).toBe(new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).format(100));
    expect(unitPrice({ price: "1.234", size: "1kg", currency: "KWD" }).display.formatted).toContain("1.234");
    expect(unitPrice({ price: 3, size: "750g", locale: "de-DE" }).display.formatted).toBe("4,00");
    expect(convert({ value: 2, from: "lb", to: "kg", locale: "ar-EG" }).formatted).toBe(new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 9 }).format(0.90718474));
    expect(formatOptions({ locale: "en-IN-u-nu-deva" }).locale).toBe("en-IN-u-nu-deva");
  });
  it("preserves cents in formatted large basket totals", () => {
    expect(unitPrice({ price: "999999999.99", size: "1item", qty: 999999 }).formatted_total).toBe("999,998,999,990,000.01");
    expect(unitPrice({ price: "999999999.999", size: "1item", qty: 999999, currency: "KWD" }).formatted_total).toBe("KWD 999,998,999,999,000.001");
  });
  it.each([
    { price: "1.1", size: "1kg", currency: "JPY" }, { price: "1.2345", size: "1kg", currency: "KWD" },
    { price: 3, size: "1kg", locale: "bad_locale" },
    { price: 3, size: "1kg", currency: "ZZZ" }, { price: 3, size: "1kg", per: "l" },
    { price: 3, size: "1kg", qty: 1, min_qty: 2 }, { price: 3, size: "1kg", typo: true },
  ])("rejects invalid pricing %j", input => expect(() => unitPrice(input)).toThrow());
});

describe("comparison", () => {
  it("detects exact same prices", () => {
    const value = compare({ offers: [{ price: 3, size: "750g" }, { price: 4, size: "1kg" }] });
    expect(value.same_price).toBe(true);
    expect(value.cheapest).toEqual(["A", "B"]);
    expect(value.offers.map(offer => offer.rank)).toEqual([1, 1]);
    expect(value.savings.percent).toBe(0);
  });
  it("ranks and reports savings against the next price", () => {
    const value = compare({ offers: [{ price: 3, size: "750g" }, { price: 3.8, size: "1kg" }, { price: 5, size: "1kg" }] });
    expect(value.cheapest).toEqual(["B"]);
    expect(value.offers.map(offer => offer.rank)).toEqual([2, 1, 3]);
    expect(value.savings).toMatchObject({ percent: 5, per_unit: 0.2, compared_with: "A" });
    expect(value.verdict).toBe("B is 5% cheaper per kg than A.");
  });
  it("applies the absolute tolerance with a fixed rank anchor", () => {
    const value = compare({ offers: [{ price: 1, size: "1000000kg" }, { price: 1.5, size: "1000000kg" }, { price: 2.1, size: "1000000kg" }] });
    expect(value.offers.map(offer => offer.rank)).toEqual([1, 1, 2]);
  });
  it("keeps ranks and ties independent of the requested unit", () => {
    const offers = [{ price: 3, size: "1kg" }, { price: 3.5, size: "1kg" }];
    expect(compare({ offers, per: "mg" }).offers.map(offer => offer.rank)).toEqual([1, 2]);
    expect(compare({ offers, per: "mg" }).tolerance).toBe(1e-12);
    expect(compare({ offers, per: "t" }).offers.map(offer => offer.rank)).toEqual([1, 2]);
  });
  it("uses density without mutating the original pack", () => {
    const value = compare({ density: "0.8", offers: [{ price: 2, size: "1l" }, { price: 2, size: "800g" }] });
    expect(value.same_price).toBe(true);
    expect(value.per).toBe("kg");
    expect(value.offers[0].total_base).toBe(1000);
    expect(value.offers[0].comparable_total_base).toBe(800);
  });
  it("handles free offers and all-free ties", () => {
    const value = compare({ offers: [{ price: 0, size: "1kg" }, { price: 1, size: "1kg" }] });
    expect(value.savings.percent).toBe(100);
    expect(value.offers[1].percent_above_cheapest).toBeNull();
    expect(compare({ offers: [{ price: 0, size: "1kg" }, { price: 0, size: "2kg" }] }).same_price).toBe(true);
  });
  it.each([
    { offers: [] }, { offers: [{ price: 1, size: "1g" }] },
    { offers: Array.from({ length: 21 }, () => ({ price: 1, size: "1g" })) },
    { offers: [{ price: 1, size: "1g" }, { price: 1, size: "1l" }] },
    { density: 1, offers: [{ price: 1, size: "1g" }, { price: 1, size: "1item" }] },
    { density: 0, offers: [{ price: 1, size: "1g" }, { price: 1, size: "1l" }] },
    { density: 1, offers: [{ price: 1, size: "1g" }, { price: 1, size: "1g" }] },
    { offers: [{ label: "A", price: 1, size: "1g" }, { label: "A", price: 1, size: "1g" }] },
    { per: "l", offers: [{ price: 1, size: "1g" }, { price: 1, size: "1g" }] },
  ])("rejects invalid comparisons %j", input => expect(() => compare(input)).toThrow());
});

describe("shrinkflation", () => {
  it("finds a hidden price increase", () => {
    const value = shrink({ old_price: 3, old_size: "500g", new_price: 3, new_size: "450g" });
    expect(value.unit_price_change_percent).toBe(11.11);
    expect(value.pack_price_change_percent).toBe(0);
    expect(value.hidden_price_increase_percentage_points).toBe(11.11);
    expect(value.verdict).toContain("11.11%");
  });
  it("supports price decreases and free new packs", () => {
    expect(shrink({ old_price: 4, old_size: "1kg", new_price: 3, new_size: "1kg" }).unit_price_change_percent).toBe(-25);
    expect(shrink({ old_price: 4, old_size: "1kg", new_price: 0, new_size: "1kg" }).unit_price_change_percent).toBe(-100);
  });
  it("rejects a zero denominator and incompatible sizes", () => {
    expect(() => shrink({ old_price: 0, old_size: "1kg", new_price: 1, new_size: "1kg" })).toThrow();
    expect(() => shrink({ old_price: 1, old_size: "1kg", new_price: 1, new_size: "1l" })).toThrow();
  });
});
