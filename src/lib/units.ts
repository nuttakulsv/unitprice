import { fail, string } from "./errors.ts";
import { Fraction } from "./fraction.ts";
import { responseNumber } from "./response-number.ts";

export const dimensions = ["mass", "volume", "count", "length", "area"] as const;
export type Dimension = typeof dimensions[number];
export type System = "metric" | "us" | "imperial";
export interface Unit {
  id: string;
  aliases: string[];
  dimension: Dimension;
  factor: string;
  system: System;
}

const u = (id: string, dimension: Dimension, factor: string, aliases: string[], system: System = "metric"): Unit => ({ id, dimension, factor, aliases, system });
export const units: Unit[] = [
  u("mg", "mass", "0.001", ["milligram", "milligrams"]),
  u("g", "mass", "1", ["gram", "grams", "gr"]),
  u("kg", "mass", "1000", ["kilogram", "kilograms", "kilo", "kilos"]),
  u("t", "mass", "1000000", ["tonne", "tonnes", "metric ton", "metric tons"]),
  u("oz", "mass", "28.349523125", ["ounce", "ounces"], "us"),
  u("lb", "mass", "453.59237", ["lbs", "pound", "pounds"], "us"),
  u("st", "mass", "6350.29318", ["stone", "stones"], "imperial"),
  u("ml", "volume", "1", ["milliliter", "milliliters", "millilitre", "millilitres"]),
  u("cl", "volume", "10", ["centiliter", "centiliters", "centilitre", "centilitres"]),
  u("dl", "volume", "100", ["deciliter", "deciliters", "decilitre", "decilitres"]),
  u("l", "volume", "1000", ["liter", "liters", "litre", "litres"]),
  u("m3", "volume", "1000000", ["m³", "cubic meter", "cubic meters", "cubic metre", "cubic metres"]),
  u("tsp", "volume", "4.92892159375", ["teaspoon", "teaspoons", "tsp_us"], "us"),
  u("tbsp", "volume", "14.78676478125", ["tablespoon", "tablespoons", "tbsp_us"], "us"),
  u("fl_oz_us", "volume", "29.5735295625", ["fl oz", "fl oz us", "us fl oz", "us fluid ounce", "us fluid ounces", "fluid ounce", "fluid ounces"], "us"),
  u("fl_oz_uk", "volume", "28.4130625", ["fl oz uk", "uk fl oz", "imperial fluid ounce", "imperial fluid ounces"], "imperial"),
  u("cup_us", "volume", "236.5882365", ["cup", "cups", "us cup", "us cups"], "us"),
  u("pint_us", "volume", "473.176473", ["pint us", "us pint", "us pints"], "us"),
  u("pint_uk", "volume", "568.26125", ["pint uk", "uk pint", "uk pints", "imperial pint", "imperial pints"], "imperial"),
  u("quart_us", "volume", "946.352946", ["quart us", "us quart", "us quarts"], "us"),
  u("quart_uk", "volume", "1136.5225", ["quart uk", "uk quart", "uk quarts", "imperial quart", "imperial quarts"], "imperial"),
  u("gallon_us", "volume", "3785.411784", ["gallon us", "us gallon", "us gallons"], "us"),
  u("gallon_uk", "volume", "4546.09", ["gallon uk", "uk gallon", "uk gallons", "imperial gallon", "imperial gallons"], "imperial"),
  u("item", "count", "1", ["items", "each", "ea", "pc", "pcs", "piece", "pieces", "unit", "units", "pack", "packs"]),
  u("pair", "count", "2", ["pairs"]),
  u("dozen", "count", "12", ["dozens", "doz"]),
  u("score", "count", "20", ["scores"]),
  ...["sheet", "roll", "pod", "tablet", "capsule", "bag"].map(id => u(id, "count", "1", [id + "s"])),
  u("wash", "count", "1", ["washes", "load", "loads", "wash/load"]),
  u("mm", "length", "0.001", ["millimeter", "millimeters", "millimetre", "millimetres"]),
  u("cm", "length", "0.01", ["centimeter", "centimeters", "centimetre", "centimetres"]),
  u("m", "length", "1", ["meter", "meters", "metre", "metres"]),
  u("km", "length", "1000", ["kilometer", "kilometers", "kilometre", "kilometres"]),
  u("in", "length", "0.0254", ["inch", "inches"], "us"),
  u("ft", "length", "0.3048", ["foot", "feet"], "us"),
  u("yd", "length", "0.9144", ["yard", "yards"], "us"),
  u("cm2", "area", "0.0001", ["cm²", "sq cm", "square centimeter", "square centimeters", "square centimetre", "square centimetres"]),
  u("m2", "area", "1", ["m²", "sq m", "square meter", "square meters", "square metre", "square metres"]),
  u("in2", "area", "0.00064516", ["in²", "sq in", "square inch", "square inches"], "us"),
  u("ft2", "area", "0.09290304", ["ft²", "sq ft", "square foot", "square feet"], "us"),
  u("yd2", "area", "0.83612736", ["yd²", "sq yd", "square yard", "square yards"], "us"),
];

export const bases: Record<Dimension, string> = { mass: "g", volume: "ml", count: "item", length: "m", area: "m2" };
export const displays: Record<Dimension, string> = { mass: "kg", volume: "l", count: "item", length: "m", area: "m2" };
const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const lookup = new Map(units.flatMap(unit => [unit.id, ...unit.aliases].map(alias => [normalize(alias), unit] as const)));

export function getUnit(value: unknown, field = "unit"): Unit {
  const name = string(value, field, 60);
  const result = lookup.get(normalize(name));
  if (!result) fail("Unknown or ambiguous unit. Use an id from /v1/units; specify US or UK for pints, quarts and gallons.", field, "UNKNOWN_UNIT");
  return result;
}

export const factor = (unit: Unit): Fraction => Fraction.of(unit.factor);

export function registry(dimension?: unknown) {
  if (dimension !== undefined && !dimensions.includes(dimension as Dimension)) fail("Use mass, volume, count, length or area.", "dimension");
  return {
    base_units: bases,
    units: units.filter(unit => dimension === undefined || unit.dimension === dimension).map(unit => ({ ...unit, factor: responseNumber(factor(unit)), factor_exact: unit.factor })),
  };
}
