import { Fraction } from "./fraction.ts";

type NumberKind = "quantity" | "percent" | "unit-price" | "pack-price";
interface CurrencyPrecision { currency?: string; minor: number }

export function responseNumber(value: Fraction, kind: NumberKind = "quantity", options?: CurrencyPrecision): number {
  if (value.n === 0n) return 0;
  const absolute = value.n < 0n ? -value.n : value.n;
  let exponent = absolute.toString().length - value.d.toString().length;
  if (exponent >= 0 ? absolute < value.d * 10n ** BigInt(exponent) : absolute * 10n ** BigInt(-exponent) < value.d) exponent--;
  const decimals = kind === "percent" ? 2
    : kind === "unit-price" ? (options?.currency ? options.minor : 4)
    : kind === "pack-price" ? (options?.minor ?? 2) : Infinity;
  const places = Math.min(decimals, 9 - exponent);
  if (places >= 0) return Number(value.fixed(places));
  // Round once at the stricter limit, including tens or larger places for very large values.
  const scale = new Fraction(10n ** BigInt(-places));
  const rounded = value.div(scale).round(0).mul(scale);
  return Number(rounded.n);
}
