import { coverNeed, searchBudget } from "./need.ts";
import { fail, invalid, InputError, keys, record, string } from "./errors.ts";
import { decimal, Fraction, HUNDRED, ZERO } from "./fraction.ts";
import { displayPrecision, exact, formatOptions, localeFields, formatted, money, percentage, type Format } from "./format.ts";
import { applyDeal, settleBasket } from "./deals.ts";
import { makePack, packJSON, parsePack } from "./parse.ts";
import { bases, displays, factor, getUnit, regionOption, resolveUnit, type Dimension, type UnitContext } from "./units.ts";
import { responseNumber } from "./response-number.ts";
import { taxOptions } from "./tax.ts";
import { convertExact } from "./conversion.ts";

export const priceFields = ["price", "size", "quantity", "unit", "count", "deal", "qty", "min_qty", "currency", "locale", "per", "region", "numbering_system", "cash_increment", "tax", "include_tax"];
export const compareFields = ["offers", "need", "density", "per", "currency", "locale", "region", "numbering_system", "cash_increment", "tax", "include_tax"];

function packInput(input: Record<string, unknown>, context: UnitContext = {}, allowOverride = false) {
  if (input.size !== undefined) {
    if (["quantity", "count", ...(!allowOverride ? ["unit"] : [])].some(key => input[key] !== undefined)) fail("Use size or quantity/unit/count, without combining them.", "size");
    return parsePack(input.size, "size", context, allowOverride ? input.unit : undefined);
  }
  return makePack(input.quantity, input.unit, input.count, context);
}

function purchase(input: Record<string, unknown>, options: Format) {
  if (input.qty !== undefined && input.min_qty !== undefined) fail("Use qty or min_qty, without combining them.", "qty");
  const tax = taxOptions(input);
  try {
    const deal = applyDeal(money(input.price, "price", options), input.deal, input.qty === undefined ? input.min_qty : input.qty, options, tax.multiplier);
    return { ...deal, json: { ...deal.json, ...tax.json } };
  } catch (error) {
    if (error instanceof InputError && error.field === "qty" && input.min_qty !== undefined) error.field = "min_qty";
    throw error;
  }
}

function rateJSON(rate: Fraction, unit: string, options: Format, quantity = 1) {
  const amount = rate.mul(factor(getUnit(unit))).mul(Fraction.of(quantity));
  return { unit, quantity, unit_price_exact: exact(amount), display_precision: displayPrecision(amount, options), price: responseNumber(amount, "unit-price", options), formatted: formatted(amount, options, true) };
}

export function unitPrice(value: unknown) {
  const input = record(value);
  keys(input, priceFields);
  const options = formatOptions(input);
  const warnings = options.warnings;
  const context: UnitContext & Format = { ...options, region: regionOption(input.region), warnings };
  if (input.per !== undefined) context.dimension = resolveUnit(input.per, "per", { region: context.region }).dimension;
  const pack = packInput(input, context);
  const deal = purchase(input, options);
  const rate = deal.effective.div(pack.total);
  const dim = pack.unit.dimension;
  const per = resolveUnit(input.per ?? displays[dim], "per", { ...context, dimension: dim });
  if (per.dimension !== dim) throw new InputError("DIMENSION_MISMATCH", "The requested unit must have the same dimension as the pack.", "per", 422);
  return {
    ...packJSON(pack), ...deal.json, currency: options.currency ?? null, ...localeFields(options),
    price_per_base_exact: exact(rate), price_per_base: responseNumber(rate, "unit-price", options), per_base_unit: bases[dim],
    display: rateJSON(rate, displays[dim], options),
    ...(dim === "mass" || dim === "volume" ? { per_100: rateJSON(rate, bases[dim], options, 100) } : {}),
    requested: rateJSON(rate, per.id, options),
    ...(warnings.length ? { warnings: [...new Set(warnings)] } : {}),
  };
}

export function compare(value: unknown, budget = searchBudget()) {
  const input = record(value);
  keys(input, compareFields);
  const options = formatOptions(input);
  const region = regionOption(input.region);
  const warnings = options.warnings;
  taxOptions(input);
  if (!Array.isArray(input.offers) || input.offers.length < 2) fail("Provide between 2 and 20 offers.", "offers");
  if (input.offers.length > 20) invalid("Provide between 2 and 20 offers.", "offers");
  const seen = new Set<string>();
  const offers = input.offers.map((value, i) => {
    try {
      const offer = record(value);
      keys(offer, ["label", "price", "size", "quantity", "unit", "count", "deal", "min_qty", "qty", "region", "tax", "include_tax"]);
      const label = offer.label === undefined ? String.fromCharCode(65 + i) : string(offer.label, "label", 80);
      if (seen.has(label)) invalid("Offer labels must be unique.", "label");
      seen.add(label);
      const context = { ...options, region: regionOption(offer.region) ?? region, warnings };
      const pack = packInput(offer, context, true);
      const deal = purchase({ tax: input.tax, include_tax: input.include_tax, ...offer }, options);
      return { label, pack, deal, total: pack.total };
    } catch (error) {
      if (error instanceof InputError) error.prepend("offers", String(i));
      throw error;
    }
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
  } else if (density) invalid("Density is only used when comparing mass with volume.", "density");
  const per = resolveUnit(input.per ?? displays[dimension], "per", { region, dimension, warnings });
  if (per.dimension !== dimension) throw new InputError("DIMENSION_MISMATCH", "The requested unit must match the comparison dimension (mass when density is used).", "per", 422);
  const plan = input.need === undefined ? undefined : coverNeed(
    parsePack(input.need, "need", { ...options, region, dimension, warnings }), offers, dimension, options, budget, density);
  const priced = offers.map(offer => ({ ...offer, rate: offer.deal.effective.div(offer.total).mul(factor(per)) }));
  const sorted = [...priced].sort((a, b) => a.rate.cmp(b.rate));
  const best = sorted[0].rate;
  // Scale the conventional-unit tolerance so choosing another display unit cannot change ranks.
  const tolerance = Fraction.of("0.000001").mul(factor(per)).div(factor(getUnit(displays[dimension])));
  const ranks = new Map<string, number>();
  let rank = 1;
  let anchor = best;
  for (const offer of sorted) {
    if ((anchor.n === 0n && offer.rate.n > 0n) || offer.rate.sub(anchor).cmp(tolerance) > 0) { rank++; anchor = offer.rate; }
    ranks.set(offer.label, rank);
  }
  const cheapest = sorted.filter(offer => ranks.get(offer.label) === 1).map(offer => offer.label);
  const next = sorted.find(offer => ranks.get(offer.label)! > 1);
  const difference = next ? next.rate.sub(best) : ZERO;
  const percent = next && next.rate.cmp(ZERO) > 0 ? difference.div(next.rate).mul(HUNDRED) : ZERO;
  const exactTie = sorted.every(offer => offer.rate.cmp(best) === 0);
  const verdict = exactTie ? "All offers have the same unit price."
    : !next ? "All unit prices are within the comparison tolerance."
    : `${cheapest.join(" and ")} ${cheapest.length === 1 ? "is" : "are"} ${percentage(percent, options)} cheaper per ${per.id} than ${next.label}.`;
  return {
    dimension, per: per.id, currency: options.currency ?? null, ...localeFields(options), warnings: [...new Set(warnings)],
    ...(plan ? { need: plan.need, cheapest_plan: plan.cheapest_plan } : {}),
    ...(density ? { density: responseNumber(density) } : {}),
    tolerance: responseNumber(tolerance), same_price: !next, exact_tie: exactTie, within_tolerance: !next, cheapest,
    savings: { per_unit_exact: exact(difference), per_unit: responseNumber(difference, "unit-price", options), percent: responseNumber(percent, "percent"), formatted_per_unit: formatted(difference, options, true), compared_with: next?.label ?? null }, verdict,
    offers: priced.map((offer, index) => ({
      ...plan?.individual[index],
      label: offer.label, ...packJSON(offer.pack), ...offer.deal.json,
      comparable_total_base: responseNumber(offer.total), comparable_base_unit: bases[dimension],
      unit_price_exact: exact(offer.rate), display_precision: displayPrecision(offer.rate, options),
      unit_price: responseNumber(offer.rate, "unit-price", options), formatted_unit_price: formatted(offer.rate, options, true), rank: ranks.get(offer.label)!, cheapest: ranks.get(offer.label) === 1,
      difference_from_cheapest: responseNumber(offer.rate.sub(best), "unit-price", options),
      percent_above_cheapest: best.cmp(ZERO) === 0 ? (offer.rate.cmp(ZERO) === 0 ? 0 : null) : responseNumber(offer.rate.sub(best).div(best).mul(HUNDRED), "percent"),
    })),
  };
}

export function convert(input: Record<string, unknown>) {
  keys(input, ["value", "from", "to", "locale", "region", "numbering_system"]);
  const options = formatOptions(input);
  const value = decimal(input.value, "value");
  const warnings = options.warnings;
  const context = { region: regionOption(input.region), warnings };
  const targetDimension = resolveUnit(input.to, "to", { region: context.region }).dimension;
  const from = resolveUnit(input.from, "from", { ...context, dimension: targetDimension });
  const to = resolveUnit(input.to, "to", { ...context, dimension: from.dimension });
  const result = convertExact(value, from, to);
  const resultNumber = responseNumber(result);
  return { value: responseNumber(value), from: from.id, to: to.id, result: resultNumber, dimension: from.dimension, ...localeFields(options), formatted: new Intl.NumberFormat(options.locale, { maximumSignificantDigits: 10, numberingSystem: options.numberingSystem }).format(resultNumber), ...(warnings.length ? { warnings: [...new Set(warnings)] } : {}) };
}

export function shrink(input: Record<string, unknown>) {
  keys(input, ["old_price", "old_size", "new_price", "new_size", "currency", "locale", "region", "numbering_system", "cash_increment", "tax", "include_tax"]);
  const options = formatOptions(input);
  const warnings = options.warnings;
  const context = { ...options, region: regionOption(input.region), warnings };
  const oldPack = parsePack(input.old_size, "old_size", context);
  const newPack = parsePack(input.new_size, "new_size", context);
  if (oldPack.unit.dimension !== newPack.unit.dimension) throw new InputError("DIMENSION_MISMATCH", "Old and new pack sizes must have the same dimension.", "new_size", 422);
  const oldPrice = money(input.old_price, "old_price", options);
  const newPrice = money(input.new_price, "new_price", options);
  if (oldPrice.cmp(ZERO) === 0) invalid("The old price must be positive to calculate percentage change.", "old_price");
  const per = getUnit(displays[oldPack.unit.dimension]);
  const tax = taxOptions(input);
  const previous = settleBasket(oldPrice, tax.multiplier, options);
  const current = settleBasket(newPrice, tax.multiplier, options);
  if (previous.total.n === 0n) invalid("The settled old price must be positive.", "old_price");
  const oldRate = previous.total.div(oldPack.total).mul(factor(per));
  const newRate = current.total.div(newPack.total).mul(factor(per));
  const change = newRate.sub(oldRate).div(oldRate).mul(HUNDRED);
  const priceChange = current.total.sub(previous.total).div(previous.total).mul(HUNDRED);
  const hidden = change.sub(priceChange);
  return {
    per: per.id, currency: options.currency ?? null, ...localeFields(options),
    old_basket: previous.json, new_basket: current.json,
    old_unit_price_exact: exact(oldRate), new_unit_price_exact: exact(newRate),
    old_unit_price: responseNumber(oldRate, "unit-price", options), new_unit_price: responseNumber(newRate, "unit-price", options),
    formatted_old_unit_price: formatted(oldRate, options, true), formatted_new_unit_price: formatted(newRate, options, true),
    unit_price_change_percent: responseNumber(change, "percent"), pack_price_change_percent: responseNumber(priceChange, "percent"),
    size_change_percent: responseNumber(newPack.total.sub(oldPack.total).div(oldPack.total).mul(HUNDRED), "percent"),
    hidden_price_increase_percentage_points: responseNumber(hidden, "percent"),
    verdict: `The unit price ${change.cmp(ZERO) < 0 ? "decreased" : change.cmp(ZERO) > 0 ? "increased" : "changed"} by ${percentage(change.abs(), options)} per ${per.id}.`,
    ...tax.json,
    ...(warnings.length ? { warnings: [...new Set(warnings)] } : {}),
  };
}
