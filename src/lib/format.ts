import { fail, string } from "./errors.ts";
import { decimal, type Fraction } from "./fraction.ts";

export interface Format { locale: string; currency?: string; minor: number }

export function formatOptions(input: Record<string, unknown>): Format {
  let locale = "en";
  if (input.locale !== undefined) {
    try {
      locale = Intl.getCanonicalLocales(string(input.locale, "locale", 80))[0];
      if (Intl.NumberFormat.supportedLocalesOf([locale]).length === 0) fail("This locale is not supported.", "locale");
    } catch { fail("Use a supported BCP 47 locale such as en, de-DE or th-TH.", "locale"); }
  }
  let currency: string | undefined;
  if (input.currency !== undefined) {
    currency = string(input.currency, "currency", 3).toUpperCase();
    if (!Intl.supportedValuesOf("currency").includes(currency)) fail("Use a supported ISO 4217 currency code such as USD, JPY or KWD.", "currency");
  }
  const minor = currency ? new Intl.NumberFormat(locale, { style: "currency", currency }).resolvedOptions().maximumFractionDigits! : 2;
  return { locale, currency, minor };
}

export function money(value: unknown, field: string, options: Format): Fraction {
  return decimal(value, field, { digits: options.minor });
}

export function formatted(value: Fraction, options: Format, perUnit = false): string {
  const digits = perUnit && !options.currency ? 4 : options.minor;
  const formatter = new Intl.NumberFormat(options.locale, options.currency
    ? { style: "currency", currency: options.currency }
    : { minimumFractionDigits: options.minor, maximumFractionDigits: digits }
  );
  return exactFormat(formatter, value.fixed(digits));
}

export function percentage(value: Fraction, options: Format): string {
  return exactFormat(new Intl.NumberFormat(options.locale, { style: "percent", maximumFractionDigits: 2 }), value.div(decimal(100, "percent")).fixed(4));
}

export function exactFormat(formatter: Intl.NumberFormat, value: string): string {
  // Intl accepts exact decimal strings; the TypeScript declaration still only lists numeric types.
  const format = formatter.format as (value: number | bigint | string) => string;
  return format(value);
}
