import { latinDigits, localized, type NumberContext } from "./numbers.ts";
import { fail, invalid, InputError, string } from "./errors.ts";
import { decimal, Fraction, integer, ZERO } from "./fraction.ts";
import { bases, factor, getUnit, resolveUnit, type Unit, type UnitContext } from "./units.ts";
import { responseNumber } from "./response-number.ts";

export interface Pack { count: number; size: Fraction; unit: Unit; total: Fraction }
type PackContext = UnitContext & NumberContext;
const numberPattern = String.raw`(?:\d+ +\d+/\d+|\d+/\d+|\d(?:[\d.,'’٫٬ ]*\d)?)`;
const bareNumber = new RegExp(`^${numberPattern}$`);
const singlePattern = new RegExp(`^(${numberPattern}) *(?![0-9.,/])(\\S.*)$`);
const compoundPattern = new RegExp(`^(${numberPattern}) *(?:lb|lbs|pounds?) +(${numberPattern}) *(?:oz|ounces?)$`, "i");

const packNames = [
  "packs?", "pkts?", "packets?", "box(?:es)?", "bottles?", "cans?", "bags?", "rolls?",
  "paquetes?", "paquets?", "pacotes?", "lots?", "pacco", "pacchi", "confezion[ei]", "packung(?:en)?",
  "pakete?", "pakken", "pak", "paczki", "paket", "gói", "упаков(?:ка|ки|ок|ці)", "пач(?:ка|ки|ек)",
  "عبوات", "عبوة", "حزم", "पैक", "แพ็ก", "แพ็ค", "ขวด", "กระป๋อง",
  "袋", "包", "罐", "盒", "箱", "瓶", "本", "个", "個", "枚", "パック", "팩", "개", "병",
].join("|");
const packLabel = `(?:${packNames})(?:装|裝|入り|入|짜리)?`;
const packWord = new RegExp(`^${packLabel}$`, "iu");
const packedSize = new RegExp(String.raw`(\d)(?:er)? *-? *${packLabel} *(?:(?:of|de|di|à|zu|je|van|po|по|ละ|من|cada) *)?(?=\d)`, "giu");

function splitPack(text: string) {
  // Convert explicit pack phrases into factors without splitting words such as "box".
  const normalized = text.replace(/^(?:(?:lot|paquete|paquet|pacote) de|pack of|confezione da) +(?=\d)/iu, "")
    .replace(packedSize, "$1×")
    .replace(/(\d) *- *(packs?)$/i, "$1 $2");
  const parts = normalized.split(/ *[xXｘＸхХ×✕＊*] *(?=\d)/);
  if (parts.length > 5) invalid("Use at most four multipack factors.", "size");
  const factors: string[] = [];
  let sized: string | undefined;
  for (const [i, part] of parts.entries()) {
    const match = /^(\d+) *(.*)$/.exec(part);
    if (parts.length > 1 && match && (!match[2] || packWord.test(match[2])) &&
        (i < parts.length - 1 || sized !== undefined)) {
      factors.push(match[1]);
    } else {
      if (sized !== undefined) fail("Use just one size and integer pack counts.", "size", "INVALID_SIZE");
      sized = part;
    }
  }
  return { factors, last: sized! };
}

function sizeNumber(text: string, context: PackContext, allowZero = false): Fraction {
  if (text.includes("/")) {
    const match = /^(?:(\d+) +)?(\d+)\/(\d+)$/.exec(text)!;
    const numerator = decimal(match[2], "size");
    const denominator = decimal(match[3], "size", { positive: true });
    if (numerator.cmp(denominator) >= 0) fail("Use a proper fraction, such as 1 1/2 lb.", "size");
    const value = decimal(match[1] ?? "0", "size").add(numerator.div(denominator));
    if (value.cmp(ZERO) < 0 || (!allowZero && value.cmp(ZERO) === 0) || value.cmp(Fraction.of(1_000_000_000)) > 0) invalid("Size must be positive and at most 1000000000.", "size");
    return value;
  }
  return decimal(localized(text, "size", context), "size", { positive: !allowZero });
}

export function makePack(quantity: unknown, unitValue: unknown, countValue?: unknown, context: PackContext = {}): Pack {
  const unit = resolveUnit(unitValue, "unit", context);
  const size = decimal(localized(quantity, "quantity", context), "quantity", { positive: true });
  const count = countValue === undefined ? 1 : integer(countValue, "count");
  return { count, size, unit, total: size.mul(factor(unit)).mul(Fraction.of(count)) };
}

function readPack(value: unknown, context: PackContext, override?: unknown): Pack {
  const text = latinDigits(string(value, "size")).replace(/\s+/g, " ");
  const { factors, last } = splitPack(text);
  let count = 1;
  for (const part of factors) {
    count *= integer(part.trim(), "size");
    if (count > 1_000_000) invalid("Multipack count must not exceed 1000000.", "size");
  }
  const compound = compoundPattern.exec(last);
  if (compound && override === undefined) {
    const pounds = sizeNumber(compound[1], context, true);
    const ounces = sizeNumber(compound[2], context, true);
    const unit = getUnit("lb");
    const size = pounds.add(ounces.div(Fraction.of(16)));
    if (size.cmp(ZERO) === 0) invalid("The total pack size must be positive.", "size");
    if (size.cmp(Fraction.of(1_000_000_000)) > 0) invalid("Size must not exceed 1000000000.", "size");
    return { count, size, unit, total: size.mul(factor(unit)).mul(Fraction.of(count)) };
  }
  // A suffix pattern can backtrack into the digits of a bare quantity.
  const match = bareNumber.test(last) ? (override === undefined ? null : [last, last, ""]) : singlePattern.exec(last);
  if (!match) fail("Use a size such as 500g, 6 x 330ml, 1 1/2 lb or 12 pack.", "size", "INVALID_SIZE");
  const size = sizeNumber(match[1], context);
  const original = override !== undefined && match[2] ? resolveUnit(match[2], "size", { region: context.region }) : undefined;
  const unit = override === undefined ? resolveUnit(match[2], "size", context)
    : resolveUnit(override, "unit", { ...context, dimension: original?.dimension ?? context.dimension });
  if (original && original.id !== unit.id) context.warnings?.push(`The unit override ${unit.id} replaces ${match[2]} in the size text.`);
  return { count, size, unit, total: size.mul(factor(unit)).mul(Fraction.of(count)) };
}

export function parsePack(value: unknown, field = "size", context: PackContext = {}, override?: unknown): Pack {
  try { return readPack(value, context, override); }
  catch (error) {
    if (error instanceof InputError && error.field === "size") error.field = field;
    throw error;
  }
}

export function packJSON(pack: Pack) {
  return { count: pack.count, size_per_item: responseNumber(pack.size), unit: pack.unit.id, dimension: pack.unit.dimension, total_base: responseNumber(pack.total), base_unit: bases[pack.unit.dimension] };
}
