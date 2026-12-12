import { InputError } from "./errors.ts";
import type { Fraction } from "./fraction.ts";
import { factor, type Unit } from "./units.ts";

export function convertExact(value: Fraction, from: Unit, to: Unit): Fraction {
  if (from.dimension !== to.dimension) throw new InputError("DIMENSION_MISMATCH", "Convert units within the same dimension.", "to", 422);
  return value.mul(factor(from)).div(factor(to));
}
