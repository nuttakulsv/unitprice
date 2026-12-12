import { describe, expect, it } from "vitest";
import app from "../src/index.ts";
import { aliasIndex, aliasRules, bases, dimensions, factor, getUnit, normalizeAlias, regionOption, regions, registry, resolveUnit, units, validateRegistry } from "../src/lib/units.ts";
import { convertExact } from "../src/lib/conversion.ts";
import { Fraction } from "../src/lib/fraction.ts";
import { currencies } from "../src/lib/currencies.ts";
import { locales, supportedLocaleTags } from "../src/lib/locales.ts";
import { compare, convert, shrink, unitPrice } from "../src/lib/pricing.ts";
import { formatOptions } from "../src/lib/format.ts";
import { openapi } from "../src/openapi.ts";

describe("worldwide unit definitions", () => {
  it.each(units)("converts $id exactly to its base definition and back", unit => {
    const base = getUnit(bases[unit.dimension]);
    const [n, d = "1"] = unit.factor.split("/");
    const expected = Fraction.of(n).div(Fraction.of(d));
    expect(convertExact(Fraction.of(1), unit, base).cmp(expected)).toBe(0);
    for (const value of ["0", "1", "0.000000001", "999999999.999999999"]) {
      const original = Fraction.of(value);
      expect(convertExact(convertExact(original, unit, base), base, unit).cmp(original)).toBe(0);
    }
  });
  it("provides complete published-source metadata and stable ids", () => {
    expect(new Set(units.map(unit => unit.id)).size).toBe(units.length);
    for (const unit of units) {
      expect(unit.id).toMatch(/^[A-Za-z][A-Za-z0-9_]*$/);
      expect(unit.name).not.toBe(""); expect(unit.symbol).not.toBe("");
      expect(unit.source.length).toBeGreaterThan(8);
      expect(new URL(unit.source_url).protocol).toBe("https:");
      expect(factor(unit).n).toBeGreaterThan(0n);
      for (const code of unit.regions) expect(regionOption(code)).toBe(code);
    }
  });
  it("requires an explicit rule for every alias collision", () => {
    expect(() => validateRegistry()).not.toThrow();
    for (const [alias, candidates] of aliasIndex) {
      if (candidates.length > 1) {
        const rule = aliasRules.get(alias);
        expect(rule, alias).toBeDefined();
        expect(candidates.some(unit => unit.id === rule!.default), alias).toBe(true);
      }
    }
    aliasIndex.set("unregisteredcollision", [units[0], units[1]]);
    try { expect(() => validateRegistry()).toThrow("Alias collision without a regional rule"); }
    finally { aliasIndex.delete("unregisteredcollision"); }
  });
  it("resolves unambiguous aliases with spaces and preserves significant symbol case", () => {
    for (const [alias, candidates] of aliasIndex) {
      if (candidates.length === 1) {
        const spelling = normalizeAlias(alias.toUpperCase()) === alias ? alias.toUpperCase() : alias;
        expect(resolveUnit(" " + spelling.split("").join(" ") + " ").id, alias).toBe(candidates[0].id);
      }
    }
  });
  it.each([
    ["ozt", "g", "31.1034768"], ["dwt", "g", "1.55517384"], ["lb_troy", "g", "373.2417216"],
    ["grain", "g", "0.06479891"], ["dram", "g", "1.7718451953125"], ["carat", "g", "0.2"],
    ["short_ton", "lb", "2000"], ["long_ton", "lb", "2240"], ["cwt_us", "lb", "100"], ["cwt_uk", "lb", "112"],
    ["tael_hk", "catty_hk", "0.0625"], ["picul", "catty_hk", "100"], ["liang_tw", "jin_tw", "0.0625"],
    ["kin_jp", "g", "600"], ["kan_jp", "g", "3750"], ["monme", "g", "3.75"], ["geun", "g", "600"],
    ["don", "g", "3.75"], ["gwan", "g", "3750"], ["tola", "grain", "180"],
    ["kati_sg", "g", "604.8"], ["tahil_sg", "g", "37.7994"], ["tael_mo", "g", "37.79931"],
    ["ul", "ml", "0.001"], ["cm3", "ml", "1"], ["cup_legal_us", "ml", "240"], ["cup_metric", "ml", "250"],
    ["tbsp_au", "ml", "20"], ["cup_jp", "ml", "200"], ["dry_quart_us", "dry_pint_us", "2"],
    ["bushel_us", "peck_us", "4"], ["oil_barrel", "gallon_us", "42"], ["go_jp", "sho_jp", "0.1"],
    ["nmi", "m", "1852"], ["mi", "ft", "5280"], ["chek", "m", "0.371475"],
    ["rai", "wa2", "400"], ["ngan", "wa2", "100"], ["acre", "ft2", "43560"],
    ["bakers_dozen", "item", "13"], ["gross", "dozen", "12"], ["ream", "item", "500"], ["egg_tray", "item", "30"],
    ["GB", "B", "1000000000"], ["GiB", "B", "1073741824"], ["TiB", "B", "1099511627776"],
    ["kWh", "J", "3600000"], ["kcal", "J", "4184"], ["BTU", "J", "1055.05585262"], ["therm_us", "J", "105480400"],
    ["year", "day", "365.2425"], ["year", "month", "12"], ["quarter", "month", "3"], ["week", "day", "7"],
  ])("matches the standard relationship %s → %s", (from, to, expected) => {
    expect(convertExact(Fraction.of(1), getUnit(from), getUnit(to)).cmp(Fraction.of(expected))).toBe(0);
  });
  it("retains non-terminating definitions as rationals", () => {
    expect(factor(getUnit("chi_cn")).mul(Fraction.of(3)).cmp(Fraction.of(1))).toBe(0);
    expect(factor(getUnit("shaku")).mul(Fraction.of(33)).cmp(Fraction.of(10))).toBe(0);
    for (const id of ["tsubo", "ping", "pyeong"]) expect(factor(getUnit(id)).mul(Fraction.of(121)).cmp(Fraction.of(400))).toBe(0);
    expect(factor(getUnit("mu")).mul(Fraction.of(15)).cmp(Fraction.of(10000))).toBe(0);
    expect(registry().units.find(unit => unit.id === "sho_jp")?.factor_exact).toBe("2401000/1331");
  });
});

describe("native and regional aliases", () => {
  it.each([
    ["克", "g"], ["公克", "g"], ["グラム", "g"], ["그램", "g"], ["กรัม", "g"], ["gam", "g"],
    ["gramos", "g"], ["gramas", "g"], ["gramme", "g"], ["Gramm", "g"], ["grammi", "g"], ["gramy", "g"],
    ["грамм", "g"], ["грам", "g"], ["г", "g"], ["غرام", "g"], ["ग्राम", "g"],
    ["公斤", "kg"], ["千克", "kg"], ["キロ", "kg"], ["킬로그램", "kg"], ["กก.", "kg"], ["กิโลกรัม", "kg"],
    ["किलो", "kg"], ["كغ", "kg"], ["кг", "kg"], ["kilogramos", "kg"], ["quilogramas", "kg"],
    ["毫升", "ml"], ["มล.", "ml"], ["ซีซี", "cm3"], ["ミリリットル", "ml"], ["мл", "ml"],
    ["リットル", "l"], ["리터", "l"], ["ลิตร", "l"], ["litros", "l"], ["litri", "l"], ["lít", "l"], ["لتر", "l"], ["लीटर", "l"],
    ["个", "item"], ["個", "item"], ["枚", "item"], ["개", "item"], ["ชิ้น", "item"], ["ฟอง", "item"], ["adet", "item"], ["打", "dozen"],
  ])("recognizes %s", (name, expected) => expect(resolveUnit(name).id).toBe(expected));
  it.each([
    ["斤", "CN", "jin_cn"], ["斤", "TW", "jin_tw"], ["斤", "HK", "catty_hk"], ["斤", "MO", "catty_mo"], ["斤", "JP", "kin_jp"], ["斤", "KR", "geun"],
    ["两", "CN", "liang_cn"], ["兩", "TW", "liang_tw"], ["tael", "HK", "tael_hk"], ["tael", "SG", "tahil_sg"],
    ["cup", "US", "cup_us"], ["cup", "AU", "cup_metric"], ["cup", "JP", "cup_jp"], ["pint", "GB", "pint_uk"],
    ["quart", "US", "quart_us"], ["gallon", "GB", "gallon_uk"], ["ton", "US", "short_ton"], ["ton", "GB", "long_ton"],
    ["升", "JP", "sho_jp"], ["尺", "HK", "chek"], ["坪", "TW", "ping"], ["tablespoon", "AU", "tbsp_au"],
  ])("resolves %s in %s", (alias, region, expected) => {
    const warnings: string[] = [];
    expect(resolveUnit(alias, "unit", { region, warnings }).id).toBe(expected);
    expect(warnings).toEqual([]);
  });
  it("warns on guessed defaults and colloquial conventions", () => {
    for (const alias of ["斤", "两", "tael", "catty", "kin", "cup", "pint", "quart", "gallon", "ton"]) {
      const warnings: string[] = [];
      resolveUnit(alias, "unit", { warnings });
      expect(warnings.length, alias).toBeGreaterThan(0);
    }
    for (const id of ["ons", "pond_metric", "khit", "egg_tray"]) {
      const warnings: string[] = [];
      expect(resolveUnit(id, "unit", { warnings }).colloquial).toBe(true);
      expect(warnings[0]).toContain("colloquial");
    }
  });
  it("keeps stable ids independent of region and handles volume ounces", () => {
    expect(resolveUnit("jin_cn", "unit", { region: "TW" }).id).toBe("jin_cn");
    expect(unitPrice({ price: 2, size: "1l", per: "ounce", region: "GB" }).requested.unit).toBe("fl_oz_uk");
    expect(unitPrice({ price: 2, size: "1l", per: "ounce" }).warnings?.length).toBeGreaterThan(0);
    expect(convert({ value: 1, from: "ounce", to: "ml", region: "GB" }).result).toBe(28.4130625);
    expect(unitPrice({ price: 2, size: "1ounce", per: "l" }).dimension).toBe("volume");
    expect(compare({ offers: [{ price: 2, size: "1l", unit: "ounce" }, { price: 2, size: "1fl_oz_us" }] }).same_price).toBe(true);
  });
  it("accepts spaces and compatibility characters", () => {
    expect(resolveUnit(" K I L O G R A M S ").id).toBe("kg");
    expect(resolveUnit("㎏").id).toBe("kg");
    expect(normalizeAlias("ＦＬ　ＯＺ")).toBe("floz");
  });
});

describe("reference endpoints", () => {
  it("filters units by dimension, system and region, and localizes groups", async () => {
    const response = await app.request("/v1/units?dimension=mass&system=traditional&region=TW&locale=zh-TW");
    expect(response.status).toBe(200);
    const data = await response.json() as ReturnType<typeof registry>;
    expect(data.units.map(unit => unit.id)).toEqual(["qian_tw", "jin_tw", "liang_tw"]);
    expect(data.groups[0].label).toBe("質量");
    expect(data.groups[0].units).toEqual(data.units);
    expect(registry().groups.map(group => group.dimension)).toEqual([...dimensions]);
  });
  it("returns every runtime-supported currency with its real minor digits", async () => {
    const response = await app.request("/v1/currencies?locale=ja-JP");
    expect(response.status).toBe(200);
    const data = await response.json() as ReturnType<typeof currencies>;
    expect(data.currencies.map(currency => currency.code)).toEqual(Intl.supportedValuesOf("currency"));
    expect(data.currencies.find(currency => currency.code === "JPY")?.minor_units).toBe(0);
    expect(data.currencies.find(currency => currency.code === "KWD")?.minor_units).toBe(3);
    for (const currency of data.currencies) {
      expect(currency.name).not.toBe("");expect(currency.symbol).not.toBe("");expect(currency.sample).not.toBe("");
    }
  });
  it("returns at least 120 locales with native, English and requested names", () => {
    const data = locales({ locale: "es" });
    expect(data.locales.length).toBeGreaterThanOrEqual(120);
    expect(new Set(data.locales.map(locale => locale.tag)).size).toBe(data.locales.length);
    for (const locale of data.locales) for (const field of ["name", "english_name", "native_name", "numbering_system", "sample_number", "sample_currency"] as const) expect(locale[field]).not.toBe("");
    for (const tag of ["en-US", "es-AR", "fr-FR", "sw-KE", "ja-JP", "en-NZ", "ar-EG-u-nu-arab", "hi-IN-u-nu-deva", "th-TH-u-nu-thai", "bn-BD-u-nu-beng", "fa-IR-u-nu-arabext", "zh-CN-u-nu-hanidec"]) expect(data.locales.some(locale => locale.tag === tag), tag).toBe(true);
  });
  it("accepts every advertised locale in pricing and formatting endpoints", async () => {
    for (const tag of supportedLocaleTags) {
      const response = await app.request("/v1/unit-price?" + new URLSearchParams({ price: "3", size: "750g", currency: "USD", locale: tag }));
      expect(response.status, tag).toBe(200);
      const result = await response.json() as ReturnType<typeof unitPrice>;
      expect(result.display.formatted, tag).toBe(new Intl.NumberFormat(tag, { style: "currency", currency: "USD" }).format(4));
      for (const path of ["/v1/convert?value=2&from=lb&to=kg", "/v1/deal?price=2.5&deal=bxgy:2,1&qty=3", "/v1/compare?offer=3@750g&offer=3.80@1kg", "/v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g"]) {
        expect((await app.request(path + "&" + new URLSearchParams({ locale: tag }))).status, `${tag} ${path}`).toBe(200);
      }
    }
  });
  it("returns localized regions that actually occur in unit metadata", async () => {
    const response = await app.request("/v1/regions?locale=th");
    const result = await response.json() as ReturnType<typeof regions>;
    expect(result.regions.map(region => region.code)).toEqual([...new Set(units.flatMap(unit => unit.regions))].sort());
    expect(result.regions.find(region => region.code === "TH")?.name).toBe("ไทย");
  });
  it.each([
    "/v1/units?system=unknown", "/v1/units?region=ZZ", "/v1/units?locale=invalid_locale",
    "/v1/currencies?locale=not_a_tag", "/v1/locales?locale=invalid_locale", "/v1/regions?locale=invalid_locale",
  ])("rejects invalid reference options on %s", async path => {
    const response = await app.request(path);
    expect(response.status).toBe(path.includes("locale=") ? 400 : 422);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });
});

describe("worldwide pricing options", () => {
  it("parses native units with a region and returns default warnings", async () => {
    const response = await app.request("/v1/parse?" + new URLSearchParams({ text: "2斤", region: "TW" }));
    expect(await response.json()).toMatchObject({ unit: "jin_tw", total_base: 1200 });
    const guessed = await app.request("/v1/parse?" + new URLSearchParams({ text: "2斤" }));
    expect(await guessed.json()).toMatchObject({ unit: "jin_cn", warnings: [expect.stringContaining("500 g")] });
  });
  it("replaces the former rejection of bare pints with a warned regional default", async () => {
    const response = await app.request("/v1/parse?text=1pint");
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ unit: "pint_us", warnings: [expect.stringContaining("US liquid pint")] });
  });
  it("prices data, energy and mean-duration subscriptions", () => {
    expect(unitPrice({ price: 20, size: "10GB" }).display).toMatchObject({ unit: "GB", price: 2 });
    expect(unitPrice({ price: 10, size: "5kWh" }).display).toMatchObject({ unit: "kWh", price: 2 });
    expect(compare({ offers: [{ price: 12, size: "1month" }, { price: 120, size: "1year" }] })).toMatchObject({ dimension: "time", per: "month", cheapest: ["B"], warnings: [expect.stringContaining("Gregorian")] });
    expect(convert({ value: 12, from: "month", to: "year" }).result).toBe(1);
  });
  it("uses per-offer regions and explicit unit overrides", () => {
    const result = compare({ offers: [{ price: 5, size: "1斤", region: "CN" }, { price: 5, size: "1斤", region: "TW" }] });
    expect(result.offers.map(offer => offer.total_base)).toEqual([500, 600]);
    expect(result.cheapest).toEqual(["B"]);
    const overridden = compare({ offers: [{ price: 3, size: "2斤", unit: "kg", region: "TW" }, { price: 3, quantity: 1, unit: "kg" }] });
    expect(overridden.offers[0].total_base).toBe(2000);
    expect(overridden.warnings[0]).toContain("override");
    expect(compare({ offers: [{ price: 3, size: "2", unit: "kg" }, { price: 3, size: "1kg" }] }).offers[0].total_base).toBe(2000);
  });
  it("taxes after the deal, then settles once; include_tax can exclude it", async () => {
    expect(unitPrice({ price: 100, size: "1kg", tax: 7 })).toMatchObject({ total: 107, tax_percent: 7, tax_included: true });
    expect(unitPrice({ price: 100, size: "1kg", tax: 7, include_tax: false }).total).toBe(100);
    const response = await app.request("/v1/deal?price=0.05&deal=pct:10&qty=3&tax=7");
    expect(await response.json()).toMatchObject({ total: 0.14, tax_percent: 7, tax_included: true });
    expect(shrink({ old_price: 3, old_size: "500g", new_price: 3, new_size: "450g", tax: 7 })).toMatchObject({ old_unit_price: 6.42, unit_price_change_percent: 11.11 });
  });
  it("allows per-offer tax overrides", () => {
    const result = compare({ tax: 20, offers: [{ price: 10, size: "1kg" }, { price: 10, size: "1kg", tax: 0 }] });
    expect(result.offers.map(offer => offer.total)).toEqual([12, 10]);
    expect(result.cheapest).toEqual(["B"]);
  });
  it.each(["arab", "deva", "thai", "beng", "hanidec"])("honors numbering system %s everywhere numbers are formatted", async numbering_system => {
    const common = { locale: "en-US", numbering_system };
    const expected = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4, numberingSystem: numbering_system }).format(4);
    expect(unitPrice({ price: 3, size: "750g", ...common }).display.formatted).toBe(expected);
    expect(convert({ value: 4, from: "g", to: "g", ...common }).formatted).toBe(new Intl.NumberFormat("en-US", { numberingSystem: numbering_system }).format(4));
    const response = await app.request("/v1/deal?" + new URLSearchParams({ price: "10", deal: "pct:20", numbering_system }));
    expect(await response.json()).toMatchObject({ formatted_total: new Intl.NumberFormat("en", { minimumFractionDigits: 2, numberingSystem: numbering_system }).format(8) });
    const result = compare({ offers: [{ price: 4, size: "1kg" }, { price: 3, size: "1kg" }], ...common });
    expect(result.verdict).toContain(new Intl.NumberFormat("en-US", { style: "percent", numberingSystem: numbering_system }).format(0.25));
    expect(shrink({ old_price: 4, old_size: "1kg", new_price: 3, new_size: "1kg", ...common }).formatted_old_unit_price).toBe(expected);
  });
  it("lets numbering_system override a locale extension", () => {
    expect(unitPrice({ price: 3, size: "750g", locale: "ar-EG-u-nu-arab", numbering_system: "latn" }).display.formatted).toBe("4.00");
  });
  it.each([
    { tax: -1 }, { tax: 101 }, { tax: "0.0000001" }, { include_tax: "yes" }, { include_tax: 1 }, { region: "ZZ" }, { region: "USA" }, { numbering_system: "unknown" },
  ])("rejects invalid new pricing options %j", input => expect(() => unitPrice({ price: 3, size: "750g", ...input })).toThrow());
  it.each([["1GB", "1kWh"], ["1day", "1GB"], ["1kWh", "1kg"], ["1day", "1item"]])("rejects mixed dimensions %s and %s even with density", (a, b) => {
    expect(() => compare({ density: 1, offers: [{ price: 1, size: a }, { price: 1, size: b }] })).toThrow("Compare matching dimensions");
  });
  it("accepts new options in GET, POST, shared query options and batches", async () => {
    const response = await app.request("/v1/compare?" + new URLSearchParams({ offer: "3@2斤", region: "TW" }) + "&offer=4@1kg&tax=7&include_tax=false&numbering_system=thai");
    expect(response.status).toBe(200);
    const batch = await app.request("/v1/compare?region=TW&numbering_system=thai&tax=7", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify([{ offers: [{ price: 3, size: "2斤" }, { price: 4, size: "1kg" }] }]) });
    expect(batch.status).toBe(200);
    expect(await batch.json()).toMatchObject({ results: [{ offers: [{ total_base: 1200, total: 3.21 }, { total: 4.28 }] }] });
  });
});

describe("public comparison page", () => {
  it("renders non-empty option lists matching the API and readable docs without JavaScript", async () => {
    const html = await (await app.request("/")).text();
    const selects = [...html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/g)];
    expect(selects.length).toBeGreaterThan(10);
    for (const [, attributes, contents] of selects) expect(contents.match(/<option\b/g)?.length, attributes).toBeGreaterThan(0);
    const localeSelect = html.match(/<select id="locale">([\s\S]*?)<\/select>/)![1];
    expect([...localeSelect.matchAll(/<option value="([^"]+)"/g)].map(match => match[1])).toEqual([...supportedLocaleTags]);
    const currencySelect = html.match(/<select id="currency">([\s\S]*?)<\/select>/)![1];
    expect([...currencySelect.matchAll(/<option value="([^"]*)"/g)].map(match => match[1])).toEqual(["", ...Intl.supportedValuesOf("currency")]);
    for (const path of Object.keys(openapi.paths)) expect(html).toContain(path);
    for (const unit of units) expect(html).toContain(`value="${unit.id}"`);
    expect(html).toContain("<noscript>"); expect(html).toContain('aria-live="polite"');
    expect(html).toContain("prefers-color-scheme:dark"); expect(html).toContain("#0f7b5f");
    expect(html).toContain("https://fairbill.nuttakul-sv.workers.dev");
    expect(html).toContain("https://dateclear.nuttakul-sv.workers.dev");
    expect(html).toContain("https://shelfdays.nuttakul-sv.workers.dev");
    expect(html).not.toMatch(/<(?:script|link)[^>]+(?:src|href)="https?:/);
    const script = [...html.matchAll(/<script(?:[^>]*)>([\s\S]*?)<\/script>/g)].at(-1)![1];
    expect(() => new Function(script)).not.toThrow();
    expect(script).toContain("history.replaceState");
    expect(script).toContain("fetch(location.origin +");
  });
  it("accepts shareable form state without putting it into the HTML", async () => {
    const state = JSON.stringify({ offers: [{ label: "</script><script>bad()</script>" }, {}] });
    const response = await app.request("/?" + new URLSearchParams({ state }));
    expect(response.status).toBe(200);
    expect(await response.text()).not.toContain("bad()");
  });
});
