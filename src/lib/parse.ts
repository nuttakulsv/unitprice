import { fail, InputError, string } from "./errors.ts";
import { decimal, Fraction, integer, ZERO } from "./fraction.ts";
import { bases, factor, getUnit, type Unit } from "./units.ts";
import { responseNumber } from "./response-number.ts";

export interface Pack { count: number; size: Fraction; unit: Unit; total: Fraction }
const numberPattern = "(?:\\d+ +\\d+/\\d+|\\d+/\\d+|\\d+(?:[.,]\\d+)?)";
const singlePattern = new RegExp(`^(${numberPattern})\\s*(.+)$`);

function sizeNumber(text: string, allowZero = false): Fraction {
  if (text.includes("/")) {
    const match = /^(?:(\d+) +)?(\d+)\/(\d+)$/.exec(text)!;
    const numerator = decimal(match[2], "size");
    const denominator = decimal(match[3], "size", { positive: true });
    if (numerator.cmp(denominator) >= 0) fail("Use a proper fraction, such as 1 1/2 lb.", "size");
    const value = decimal(match[1] ?? "0", "size").add(numerator.div(denominator));
    if (value.cmp(ZERO) < 0 || (!allowZero && value.cmp(ZERO) === 0) || value.cmp(Fraction.of(1_000_000_000)) > 0) fail("Size must be positive and at most 1000000000.", "size");
    return value;
  }
  // A single comma is a decimal separator, never a thousands separator.
  return decimal(text.replace(",", "."), "size", { positive: !allowZero });
}

export function makePack(quantity: unknown, unitValue: unknown, countValue?: unknown): Pack {
  const unit = getUnit(unitValue);
  const size = decimal(quantity, "quantity", { positive: true });
  const count = countValue === undefined ? 1 : integer(countValue, "count");
  return { count, size, unit, total: size.mul(factor(unit)).mul(Fraction.of(count)) };
}

function readPack(value: unknown): Pack {
  const text = string(value, "size").toLowerCase().replace(/×/g, "x").replace(/\s+/g, " ");
  const parts = text.split(/\s*x\s*/);
  if (parts.length > 5) fail("Use at most four multipack factors.", "size");
  const last = parts.pop()!;
  let count = 1;
  for (const part of parts) {
    count *= integer(part.trim(), "size");
    if (count > 1_000_000) fail("Multipack count must not exceed 1000000.", "size");
  }
  const compound = new RegExp(`^(${numberPattern})\\s*(lb|lbs|pounds?)\\s+(${numberPattern})\\s*(oz|ounces?)$`).exec(last);
  if (compound) {
    const pounds = sizeNumber(compound[1], true);
    const ounces = sizeNumber(compound[3], true);
    const unit = getUnit("lb");
    const size = pounds.add(ounces.div(Fraction.of(16)));
    if (size.cmp(ZERO) === 0) fail("The total pack size must be positive.", "size");
    if (size.cmp(Fraction.of(1_000_000_000)) > 0) fail("Size must not exceed 1000000000.", "size");
    return { count, size, unit, total: size.mul(factor(unit)).mul(Fraction.of(count)) };
  }
  const match = singlePattern.exec(last);
  if (!match) fail("Use a size such as 500g, 6 x 330ml, 1 1/2 lb or 12 pack.", "size", "INVALID_SIZE");
  const size = sizeNumber(match[1]);
  let unit: Unit;
  try { unit = getUnit(match[2]); }
  catch (error) {
    if (error instanceof InputError) error.field = "size";
    throw error;
  }
  return { count, size, unit, total: size.mul(factor(unit)).mul(Fraction.of(count)) };
}

export function parsePack(value: unknown, field = "size"): Pack {
  try { return readPack(value); }
  catch (error) {
    if (error instanceof InputError && error.field === "size") error.field = field;
    throw error;
  }
}

export function packJSON(pack: Pack) {
  return { count: pack.count, size_per_item: responseNumber(pack.size), unit: pack.unit.id, dimension: pack.unit.dimension, total_base: responseNumber(pack.total), base_unit: bases[pack.unit.dimension] };
}
