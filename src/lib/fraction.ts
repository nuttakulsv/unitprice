import { fail, invalid } from "./errors.ts";

function gcd(a: bigint, b: bigint): bigint {
  while (b) [a, b] = [b, a % b];
  return a < 0n ? -a : a;
}

export class Fraction {
  readonly n: bigint;
  readonly d: bigint;

  constructor(n: bigint, d = 1n) {
    if (d === 0n) throw new RangeError("Zero denominator.");
    if (d < 0n) { n = -n; d = -d; }
    const divisor = gcd(n, d);
    this.n = n / divisor;
    this.d = d / divisor;
  }

  static of(value: string | number): Fraction {
    const s = String(value);
    const [whole, decimal = ""] = s.split(".");
    const sign = whole.startsWith("-") ? -1n : 1n;
    return new Fraction(BigInt(whole) * 10n ** BigInt(decimal.length) + sign * BigInt(decimal || "0"), 10n ** BigInt(decimal.length));
  }

  add(b: Fraction): Fraction { return new Fraction(this.n * b.d + b.n * this.d, this.d * b.d); }
  sub(b: Fraction): Fraction { return new Fraction(this.n * b.d - b.n * this.d, this.d * b.d); }
  mul(b: Fraction): Fraction { return new Fraction(this.n * b.n, this.d * b.d); }
  div(b: Fraction): Fraction { return new Fraction(this.n * b.d, this.d * b.n); }
  cmp(b: Fraction): number { const delta = this.n * b.d - b.n * this.d; return delta < 0n ? -1 : delta > 0n ? 1 : 0; }
  abs(): Fraction { return new Fraction(this.n < 0n ? -this.n : this.n, this.d); }
  number(): number { return Number(this.n) / Number(this.d); }

  round(digits: number): Fraction {
    const scale = 10n ** BigInt(digits);
    const a = this.n < 0n ? -this.n : this.n;
    const rounded = (a * scale * 2n + this.d) / (2n * this.d);
    return new Fraction(this.n < 0n ? -rounded : rounded, scale);
  }

  fixed(digits: number): string {
    const rounded = this.round(digits);
    const scaled = rounded.n * 10n ** BigInt(digits) / rounded.d;
    const absolute = (scaled < 0n ? -scaled : scaled).toString().padStart(digits + 1, "0");
    return `${scaled < 0n ? "-" : ""}${digits ? absolute.slice(0, -digits) + "." + absolute.slice(-digits) : absolute}`;
  }
}

export const ZERO = Fraction.of(0);
export const ONE = Fraction.of(1);
export const HUNDRED = Fraction.of(100);

export function decimal(value: unknown, field: string, options: { positive?: boolean; max?: number; digits?: number } = {}): Fraction {
  const { positive = false, max = 1_000_000_000, digits = 9 } = options;
  if ((typeof value !== "string" && typeof value !== "number") || !/^-?\d+(?:\.\d+)?$/.test(String(value)) || String(value).length > 32) {
    fail("Expected an ordinary decimal number without separators or exponents.", field);
  }
  const result = Fraction.of(value);
  if ((String(value).split(".")[1]?.length ?? 0) > digits) invalid(`Use at most ${digits} decimal places.`, field);
  if (result.cmp(ZERO) < 0 || (positive && result.cmp(ZERO) === 0) || result.cmp(Fraction.of(max)) > 0) {
    invalid(`Expected a ${positive ? "positive" : "non-negative"} value no greater than ${max}.`, field);
  }
  return result;
}

export function integer(value: unknown, field: string, max = 1_000_000): number {
  const result = decimal(value, field, { positive: true, max, digits: 0 });
  return result.number();
}
