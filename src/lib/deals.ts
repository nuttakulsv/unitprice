import { fail, invalid, string } from "./errors.ts";
import { decimal, Fraction, HUNDRED, integer, ONE } from "./fraction.ts";
import { exact, formatted, type Format } from "./format.ts";
import { responseNumber } from "./response-number.ts";

function settlement(subtotal: Fraction, multiplier: Fraction, options: Format) {
  const accounting = subtotal.mul(multiplier).round(options.minor);
  const step = options.cashIncrement;
  const total = step ? accounting.div(step).round(0).mul(step) : accounting;
  return { total, accounting, step };
}

export function settleBasket(subtotal: Fraction, multiplier: Fraction, options: Format) {
  const { accounting, total, step } = settlement(subtotal, multiplier, options);
  return {
    total,
    json: {
      accounting_precision: options.minor,
      accounting_total_exact: accounting.fixed(options.minor),
      total_exact: total.fixed(options.minor),
      ...(step ? { cash_increment: step.fixed(options.minor), cash_adjustment_exact: total.sub(accounting).fixed(options.minor) } : {}),
    },
  };
}

export function applyDeal(price: Fraction, dealValue: unknown, quantity: unknown, options: Format, taxMultiplier = ONE) {
  const qty = quantity === undefined ? 1 : integer(quantity, "qty");
  let subtotal = (count: number) => price.mul(Fraction.of(count));
  let bundleSize = 1;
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
      const discounted = price.mul(HUNDRED.sub(percent)).div(HUNDRED);
      subtotal = count => discounted.mul(Fraction.of(count));
    } else if (kind === "off") {
      const discount = decimal(values[0], "deal", { digits: options.minor });
      if (discount.cmp(price) > 0) invalid("The amount off cannot exceed the pack price.", "deal", "INVALID_DEAL");
      const discounted = price.sub(discount);
      subtotal = count => discounted.mul(Fraction.of(count));
    } else if (kind === "bxgy") {
      const buy = integer(values[0], "deal", 1000);
      const free = integer(values[1], "deal", 1000);
      const group = buy + free;
      subtotal = count => price.mul(Fraction.of(Math.floor(count / group) * buy + Math.min(count % group, buy)));
    } else if (kind === "multi") {
      const group = integer(values[0], "deal", 1000);
      const bundle = decimal(values[1], "deal", { digits: options.minor });
      bundleSize = group;
      subtotal = count => bundle.mul(Fraction.of(Math.floor(count / group))).add(price.mul(Fraction.of(count % group)));
    } else if (kind === "nth") {
      const nth = integer(values[0], "deal", 1000);
      if (nth < 2) invalid("The discounted item number must be at least 2.", "deal", "INVALID_DEAL");
      const percent = decimal(values[1], "deal", { max: 100, digits: 6 });
      const discount = price.mul(percent).div(HUNDRED);
      subtotal = count => price.mul(Fraction.of(count)).sub(discount.mul(Fraction.of(Math.floor(count / nth))));
    } else fail("Unknown deal. Use pct, off, bxgy, multi or nth.", "deal", "INVALID_DEAL");
  }
  const basket = settleBasket(subtotal(qty), taxMultiplier, options);
  const total = basket.total;
  const effective = total.div(Fraction.of(qty));
  return {
    total, effective, bundleSize,
    totalFor: (count: number) => settlement(subtotal(count), taxMultiplier, options).total,
    json: { deal, quantity: qty, ...basket.json, effective_price_per_pack_exact: exact(effective), original_price: responseNumber(price, "pack-price", options), total: responseNumber(total, "pack-price", options), effective_price_per_pack: responseNumber(effective, "pack-price", options), formatted_total: formatted(total, options), formatted_effective_price: formatted(effective, options) },
  };
}
