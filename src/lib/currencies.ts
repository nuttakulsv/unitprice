import { currencyPrecision, formatOptions, localeFields } from "./format.ts";

function catalog(locale: string) {
  // Parse the numbering extension once for the entire currency catalog.
  const { baseName, numberingSystem } = new Intl.Locale(locale);
  const names = new Intl.DisplayNames([baseName], { type: "currency" });
  return Intl.supportedValuesOf("currency").map(code => {
    const formatter = new Intl.NumberFormat(baseName, { numberingSystem, style: "currency", currency: code });
    const parts = formatter.formatToParts(1234.5);
    return {
      code, name: names.of(code) ?? code,
      symbol: parts.find(part => part.type === "currency")?.value ?? code,
      minor_units: currencyPrecision(code, formatter),
      sample: parts.map(part => part.value).join(""),
    };
  });
}

const catalogs = new Map<string, ReturnType<typeof catalog>>();
export function currencies(input: Record<string, unknown> = {}) {
  const options = formatOptions(input);
  const { locale } = options;
  let entries = catalogs.get(locale);
  if (!entries) {
    entries = catalog(locale);
    if (catalogs.size >= 12) catalogs.delete(catalogs.keys().next().value!);
    catalogs.set(locale, entries);
  }
  return { ...localeFields(options), currencies: entries };
}
