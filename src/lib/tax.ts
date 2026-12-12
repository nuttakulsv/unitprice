import { responseNumber } from "./response-number.ts";
import { fail } from "./errors.ts";
import { decimal, HUNDRED, ONE, ZERO } from "./fraction.ts";

export function taxOptions(input: Record<string, unknown>) {
  const rate = input.tax === undefined ? ZERO : decimal(input.tax, "tax", { max: 100, digits: 6 });
  let include = true;
  if (input.include_tax !== undefined) {
    if ([true, "true"].includes(input.include_tax as boolean | string)) include = true;
    else if ([false, "false"].includes(input.include_tax as boolean | string)) include = false;
    else fail("Use true or false for include_tax.", "include_tax");
  }
  const specified = input.tax !== undefined || input.include_tax !== undefined;
  const json = specified ? {
    tax_percent: responseNumber(rate, "percent"),
    tax_percent_exact: rate.fixed(6).replace(/\.?0+$/, ""),
    tax_included: include,
  } : {};
  return { multiplier: include ? ONE.add(rate.div(HUNDRED)) : ONE, json };
}
