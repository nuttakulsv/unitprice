import { localized } from "./numbers.ts";
import { fail, invalid, string } from "./errors.ts";
import { decimal, HUNDRED, type Fraction } from "./fraction.ts";

export interface Format { locale: string; locale_requested?: string; explicitLocale?: boolean; warnings?: string[]; currency?: string; minor: number; numberingSystem?: string; cashIncrement?: Fraction }

const currencyCodes = new Set(Intl.supportedValuesOf("currency"));
const numberingSystems = new Set(Intl.supportedValuesOf("numberingSystem"));
const minorDigits = new Map<string, number>();
export function currencyPrecision(code: string, formatter?: Intl.NumberFormat): number {
  let digits = minorDigits.get(code);
  if (digits === undefined) {
    const currency = formatter ?? new Intl.NumberFormat("en", { style: "currency", currency: code });
    digits = currency.resolvedOptions().maximumFractionDigits!;
    minorDigits.set(code, digits);
  }
  return digits;
}

const formatters = new Map<string, Intl.NumberFormat>();

function numberFormat(locale: string, config: Intl.NumberFormatOptions) {
  const key = locale + JSON.stringify(config);
  const previous = formatters.get(key);
  if (previous) return previous;
  const formatter = new Intl.NumberFormat(locale, config);
  if (formatters.size >= 96) formatters.delete(formatters.keys().next().value!);
  formatters.set(key, formatter);
  return formatter;
}

const resolvedTags = new Map<string, string>();

// Intl accepts Unicode locale identifiers, a subset of BCP 47. Truncate older
// language forms that Intl rejects, but still validate the entire suffix.
function lookupTag(tag: string) {
  if (/^x(?:-[a-z0-9]{1,8})+$/i.test(tag)) return "en";
  if (/^en-gb-oed$/i.test(tag)) return "en-GB";
  if (/^sgn-(be-fr|be-nl|ch-de)$/i.test(tag)) return "sgn";
  if (/^i-(ami|bnn|default|enochian|hak|klingon|lux|mingo|navajo|pwn|tao|tay|tsu)$/i.test(tag)) return "en";
  const extended = /^([a-z]{2,3})(?:-[a-z]{3}){1,3}(?=-|$)/i.exec(tag);
  const reserved = /^[a-z]{4}(?=-|$)/i.exec(tag);
  if (extended || reserved) {
    const prefix = extended?.[0] ?? reserved![0];
    Intl.getCanonicalLocales("und" + tag.slice(prefix.length));
    return extended?.[1] ?? "en";
  }
  return tag;
}

function resolveLocale(tag: string) {
  const known = resolvedTags.get(tag);
  if (known) return known;
  let locale = "en";
  try {
    // Lookup strips unsupported subtags. Test support first to avoid the host's default locale.
    const candidate = lookupTag(tag);
    if (Intl.NumberFormat.supportedLocalesOf(candidate, { localeMatcher: "lookup" }).length) {
      locale = new Intl.NumberFormat(candidate, { localeMatcher: "lookup" }).resolvedOptions().locale;
    }
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    fail("Use a BCP 47 locale such as en, de-DE or th-TH.", "locale");
  }
  if (resolvedTags.size >= 256) resolvedTags.delete(resolvedTags.keys().next().value!);
  resolvedTags.set(tag, locale);
  return locale;
}

export function localeFields(options: Format) {
  const { locale, locale_requested } = options;
  return locale_requested ? { locale, locale_requested } : { locale };
}

export function formatOptions(input: Record<string, unknown>): Format & { warnings: string[] } {
  const requested = input.locale === undefined ? "en" : string(input.locale, "locale", 80);
  const locale = requested === "en" ? "en" : resolveLocale(requested);
  let currency: string | undefined;
  if (input.currency !== undefined) {
    currency = string(input.currency, "currency", 3).toUpperCase();
    if (!currencyCodes.has(currency)) invalid("Use a supported ISO 4217 currency code such as USD, JPY or KWD.", "currency");
  }
  let numberingSystem: string | undefined;
  if (input.numbering_system !== undefined) {
    numberingSystem = string(input.numbering_system, "numbering_system", 20);
    if (!numberingSystems.has(numberingSystem)) invalid("Use a supported Unicode numbering system such as latn, arab, deva, thai or beng.", "numbering_system");
  }
  const minor = currency ? currencyPrecision(currency) : 2;
  const cashIncrement = input.cash_increment === undefined ? undefined :
    decimal(input.cash_increment, "cash_increment", { digits: minor, positive: true });
  return { locale, ...(requested === locale ? {} : { locale_requested: requested }), explicitLocale: input.locale !== undefined, currency, minor, numberingSystem, cashIncrement, warnings: [] };
}

export function money(value: unknown, field: string, options: Format): Fraction {
  return decimal(localized(value, field, options), field, { digits: options.minor });
}

export function exact(value: Fraction): string {
  return value.d === 1n ? String(value.n) : `${value.n}/${value.d}`;
}

export function displayPrecision(value: Fraction, options: Format, perUnit = true): number {
  const digits = perUnit && !options.currency ? 4 : options.minor;
  if (value.n === 0n || value.n * 10n ** BigInt(digits) >= value.d) return digits;
  // Keep two significant digits for sub-minor rates, even on very large packs.
  const gap = String(value.d).length - String(value.n).length;
  return Math.max(digits, gap + (value.n * 10n ** BigInt(gap) < value.d ? 2 : 1));
}

export function formatted(value: Fraction, options: Format, perUnit = false): string {
  const digits = displayPrecision(value, options, perUnit);
  const formatter = numberFormat(options.locale, {
    numberingSystem: options.numberingSystem,
    ...(options.currency ? { style: "currency", currency: options.currency } : {}),
    minimumFractionDigits: options.minor, maximumFractionDigits: digits,
  });
  return exactFormat(formatter, value.fixed(digits));
}

export function percentage(value: Fraction, options: Format): string {
  return exactFormat(numberFormat(options.locale, { style: "percent", maximumFractionDigits: 2, numberingSystem: options.numberingSystem }), value.div(HUNDRED).fixed(4));
}

export function exactFormat(formatter: Intl.NumberFormat, value: string): string {
  // Intl accepts exact decimal strings; the TypeScript declaration still only lists numeric types.
  const format = formatter.format as (value: number | bigint | string) => string;
  return format(value);
}
