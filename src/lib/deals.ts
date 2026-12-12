import { fail, string } from "./errors.ts";
import { decimal, Fraction, HUNDRED, integer } from "./fraction.ts";
import { formatted, money, type Format } from "./format.ts";
import { responseNumber } from "./response-number.ts";

export function applyDeal(price: Fraction, dealValue: unknown, quantity: unknown, options: Format) {
  const qty = quantity === undefined ? 1 : integer(quantity, "qty");
  let total = price.mul(Fraction.of(qty));
  let deal: string | null = null;
  if (dealValue !== undefined) {
    deal = string(dealValue, "deal", 80);
    const [kind, args, extra] = deal.split(":");
    if (!args || extra !== undefined) fail("Use pct:20, off:1.50, bxgy:2,1, multi:3,10 or nth:2,50.", "deal", "INVALID_DEAL");
    const values = args.split(",");
    const expected = kind === "pct" || kind === "off" ? 1 : 2;
    if (values.length !== expected) fail("Incorrect number of deal arguments.", "deal", "INVALID_DEAL");
    if (kind === "pct") {
      const percent = decimal(values[0], "deal", { max: 100, digits: 6 });
      total = total.mul(HUNDRED.sub(percent)).div(HUNDRED);
    } else if (kind === "off") {
      const discount = money(values[0], "deal", options);
      if (discount.cmp(price) > 0) fail("The amount off cannot exceed the pack price.", "deal", "INVALID_DEAL");
      total = price.sub(discount).mul(Fraction.of(qty));
    } else if (kind === "bxgy") {
      const buy = integer(values[0], "deal", 1000);
      const free = integer(values[1], "deal", 1000);
      const group = buy + free;
      const paid = Math.floor(qty / group) * buy + Math.min(qty % group, buy);
      total = price.mul(Fraction.of(paid));
    } else if (kind === "multi") {
      const group = integer(values[0], "deal", 1000);
      const bundle = money(values[1], "deal", options);
      total = bundle.mul(Fraction.of(Math.floor(qty / group))).add(price.mul(Fraction.of(qty % group)));
    } else if (kind === "nth") {
      const nth = integer(values[0], "deal", 1000);
      if (nth < 2) fail("The discounted item number must be at least 2.", "deal", "INVALID_DEAL");
      const percent = decimal(values[1], "deal", { max: 100, digits: 6 });
      total = total.sub(price.mul(Fraction.of(Math.floor(qty / nth))).mul(percent).div(HUNDRED));
    } else fail("Unknown deal. Use pct, off, bxgy, multi or nth.", "deal", "INVALID_DEAL");
  }
  // Round the basket total once, half up, to the currency's minor unit.
  total = total.round(options.minor);
  const effective = total.div(Fraction.of(qty));
  return {
    total, effective,
    json: { deal, quantity: qty, original_price: responseNumber(price, "pack-price", options), total: responseNumber(total, "pack-price", options), effective_price_per_pack: responseNumber(effective, "pack-price", options), formatted_total: formatted(total, options), formatted_effective_price: formatted(effective, options) },
  };
}
