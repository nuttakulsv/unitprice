import { fail, InputError, keys, record, string } from "./errors.ts";
import { decimal, Fraction, HUNDRED, ZERO } from "./fraction.ts";
import { formatOptions, formatted, money, percentage, type Format } from "./format.ts";
import { applyDeal } from "./deals.ts";
import { makePack, packJSON, parsePack } from "./parse.ts";
import { bases, displays, factor, getUnit, type Dimension } from "./units.ts";
import { responseNumber } from "./response-number.ts";

export const priceFields = ["price", "size", "quantity", "unit", "count", "deal", "qty", "min_qty", "currency", "locale", "per"];
export const compareFields = ["offers", "density", "per", "currency", "locale"];

function packInput(input: Record<string, unknown>) {
  if (input.size !== undefined) {
    if (["quantity", "unit", "count"].some(key => input[key] !== undefined)) fail("Use size or quantity/unit/count, without combining them.", "size");
    return parsePack(input.size);
  }
  return makePack(input.quantity, input.unit, input.count);
}

function purchase(input: Record<string, unknown>, options: Format) {
  if (input.qty !== undefined && input.min_qty !== undefined) fail("Use qty or min_qty, without combining them.", "qty");
  return applyDeal(money(input.price, "price", options), input.deal, input.qty ?? input.min_qty, options);
}

function rateJSON(rate: Fraction, unit: string, options: Format, quantity = 1) {
  const amount = rate.mul(factor(getUnit(unit))).mul(Fraction.of(quantity));
  return { unit, quantity, price: responseNumber(amount, "unit-price", options), formatted: formatted(amount, options, true) };
}

export function unitPrice(value: unknown) {
  const input = record(value);
  keys(input, priceFields);
  const options = formatOptions(input);
  const pack = packInput(input);
  const deal = purchase(input, options);
  const rate = deal.effective.div(pack.total);
  const dim = pack.unit.dimension;
  const per = input.per === undefined ? getUnit(displays[dim]) : getUnit(input.per, "per");
  if (per.dimension !== dim) throw new InputError("DIMENSION_MISMATCH", "The requested unit must have the same dimension as the pack.", "per", 422);
  return {
    ...packJSON(pack), ...deal.json, currency: options.currency ?? null, locale: options.locale,
    price_per_base: responseNumber(rate, "unit-price", options), per_base_unit: bases[dim],
    display: rateJSON(rate, displays[dim], options),
    ...(dim === "mass" || dim === "volume" ? { per_100: rateJSON(rate, bases[dim], options, 100) } : {}),
    requested: rateJSON(rate, per.id, options),
  };
}

export function compare(value: unknown) {
  const input = record(value);
  keys(input, compareFields);
  const options = formatOptions(input);
  if (!Array.isArray(input.offers) || input.offers.length < 2 || input.offers.length > 20) fail("Provide between 2 and 20 offers.", "offers");
  const seen = new Set<string>();
  const offers = input.offers.map((value, i) => {
    const offer = record(value, `offers[${i}]`);
    keys(offer, ["label", "price", "size", "quantity", "unit", "count", "deal", "min_qty", "qty"]);
    const label = offer.label === undefined ? String.fromCharCode(65 + i) : string(offer.label, `offers[${i}].label`, 80);
    if (seen.has(label)) fail("Offer labels must be unique.", "label");
    seen.add(label);
    const pack = packInput(offer);
    const deal = purchase(offer, options);
    return { label, pack, deal, total: pack.total };
  });
  const dims = new Set(offers.map(offer => offer.pack.unit.dimension));
  let dimension: Dimension = offers[0].pack.unit.dimension;
  const density = input.density === undefined ? undefined : decimal(input.density, "density", { positive: true, max: 100_000 });
  if (dims.size > 1) {
    if (dims.size !== 2 || !dims.has("mass") || !dims.has("volume") || !density) {
      throw new InputError("DIMENSION_MISMATCH", "Compare matching dimensions, or provide density in g/ml to compare mass and volume. Count cannot be mixed with other dimensions.", "offers", 422);
    }
    dimension = "mass";
    for (const offer of offers) if (offer.pack.unit.dimension === "volume") offer.total = offer.total.mul(density);
  } else if (density) fail("Density is only used when comparing mass with volume.", "density");
  const per = input.per === undefined ? getUnit(displays[dimension]) : getUnit(input.per, "per");
  if (per.dimension !== dimension) throw new InputError("DIMENSION_MISMATCH", "The requested unit must match the comparison dimension (mass when density is used).", "per", 422);
  const priced = offers.map(offer => ({ ...offer, rate: offer.deal.effective.div(offer.total).mul(factor(per)) }));
  const sorted = [...priced].sort((a, b) => a.rate.cmp(b.rate));
  const best = sorted[0].rate;
  // Scale the conventional-unit tolerance so choosing another display unit cannot change ranks.
  const tolerance = Fraction.of("0.000001").mul(factor(per)).div(factor(getUnit(displays[dimension])));
  const ranks = new Map<string, number>();
  let rank = 1;
  let anchor = best;
  for (const offer of sorted) {
    if (offer.rate.sub(anchor).cmp(tolerance) > 0) { rank++; anchor = offer.rate; }
    ranks.set(offer.label, rank);
  }
  const cheapest = sorted.filter(offer => ranks.get(offer.label) === 1).map(offer => offer.label);
  const next = sorted.find(offer => ranks.get(offer.label)! > 1);
  const difference = next ? next.rate.sub(best) : ZERO;
  const percent = next && next.rate.cmp(ZERO) > 0 ? difference.div(next.rate).mul(HUNDRED) : ZERO;
  const verdict = !next ? "All offers have the same unit price."
    : `${cheapest.join(" and ")} ${cheapest.length === 1 ? "is" : "are"} ${percentage(percent, options)} cheaper per ${per.id} than ${next.label}.`;
  return {
    dimension, per: per.id, currency: options.currency ?? null, locale: options.locale,
    ...(density ? { density: responseNumber(density) } : {}),
    tolerance: responseNumber(tolerance), same_price: !next, cheapest,
    savings: { per_unit: responseNumber(difference, "unit-price", options), percent: responseNumber(percent, "percent"), formatted_per_unit: formatted(difference, options, true), compared_with: next?.label ?? null }, verdict,
    offers: priced.map(offer => ({
      label: offer.label, ...packJSON(offer.pack), ...offer.deal.json,
      comparable_total_base: responseNumber(offer.total), comparable_base_unit: bases[dimension],
      unit_price: responseNumber(offer.rate, "unit-price", options), formatted_unit_price: formatted(offer.rate, options, true), rank: ranks.get(offer.label)!, cheapest: ranks.get(offer.label) === 1,
      difference_from_cheapest: responseNumber(offer.rate.sub(best), "unit-price", options),
      percent_above_cheapest: best.cmp(ZERO) === 0 ? (offer.rate.cmp(ZERO) === 0 ? 0 : null) : responseNumber(offer.rate.sub(best).div(best).mul(HUNDRED), "percent"),
    })),
  };
}

export function convert(input: Record<string, unknown>) {
  keys(input, ["value", "from", "to", "locale"]);
  const options = formatOptions(input);
  const value = decimal(input.value, "value");
  const from = getUnit(input.from, "from");
  const to = getUnit(input.to, "to");
  if (from.dimension !== to.dimension) throw new InputError("DIMENSION_MISMATCH", "Convert units within the same dimension.", "to", 422);
  const result = value.mul(factor(from)).div(factor(to));
  const resultNumber = responseNumber(result);
  return { value: responseNumber(value), from: from.id, to: to.id, result: resultNumber, dimension: from.dimension, locale: options.locale, formatted: new Intl.NumberFormat(options.locale, { maximumSignificantDigits: 10 }).format(resultNumber) };
}

export function shrink(input: Record<string, unknown>) {
  keys(input, ["old_price", "old_size", "new_price", "new_size", "currency", "locale"]);
  const options = formatOptions(input);
  const oldPack = parsePack(input.old_size, "old_size");
  const newPack = parsePack(input.new_size, "new_size");
  if (oldPack.unit.dimension !== newPack.unit.dimension) throw new InputError("DIMENSION_MISMATCH", "Old and new pack sizes must have the same dimension.", "new_size", 422);
  const oldPrice = money(input.old_price, "old_price", options);
  const newPrice = money(input.new_price, "new_price", options);
  if (oldPrice.cmp(ZERO) === 0) fail("The old price must be positive to calculate percentage change.", "old_price");
  const per = getUnit(displays[oldPack.unit.dimension]);
  const oldRate = oldPrice.div(oldPack.total).mul(factor(per));
  const newRate = newPrice.div(newPack.total).mul(factor(per));
  const change = newRate.sub(oldRate).div(oldRate).mul(HUNDRED);
  const priceChange = newPrice.sub(oldPrice).div(oldPrice).mul(HUNDRED);
  const hidden = change.sub(priceChange);
  return {
    per: per.id, currency: options.currency ?? null, locale: options.locale,
    old_unit_price: responseNumber(oldRate, "unit-price", options), new_unit_price: responseNumber(newRate, "unit-price", options),
    formatted_old_unit_price: formatted(oldRate, options, true), formatted_new_unit_price: formatted(newRate, options, true),
    unit_price_change_percent: responseNumber(change, "percent"), pack_price_change_percent: responseNumber(priceChange, "percent"),
    size_change_percent: responseNumber(newPack.total.sub(oldPack.total).div(oldPack.total).mul(HUNDRED), "percent"),
    hidden_price_increase_percentage_points: responseNumber(hidden, "percent"),
    verdict: `The unit price ${change.cmp(ZERO) < 0 ? "decreased" : change.cmp(ZERO) > 0 ? "increased" : "changed"} by ${percentage(change.abs(), options)} per ${per.id}.`,
  };
}
