import { InputError } from "./errors.ts";
import { Fraction } from "./fraction.ts";
import { formatted, type Format } from "./format.ts";
import type { Pack } from "./parse.ts";
import { responseNumber } from "./response-number.ts";
import { bases, factor, type Dimension } from "./units.ts";

interface Offer {
  label: string;
  total: Fraction;
  deal: { bundleSize: number; totalFor(count: number): Fraction };
}

interface Selection {
  offer: number;
  packs: number;
  cost: bigint;
  amount: bigint;
}

interface Plan {
  amount: bigint;
  cost: bigint;
  packs: number;
  choice?: Selection;
  previous?: Plan;
}

export function searchBudget() {
  return { quantities: 128, transitions: 6000 };
}

function tooLarge(): never {
  throw new InputError("WORK_LIMIT_EXCEEDED", "Reduce need or split the batch. Allow 128 pack quantities and 6000 search transitions per request.", "need", 422);
}

function better(candidate: Plan, best?: Plan) {
  return !best || candidate.cost < best.cost ||
    (candidate.cost === best.cost && (candidate.amount < best.amount ||
      (candidate.amount === best.amount && candidate.packs < best.packs)));
}

export function coverNeed(need: Pack, offers: Offer[], dimension: Dimension, options: Format,
  budget: ReturnType<typeof searchBudget>, density?: Fraction) {
  const volume = dimension === "mass" && need.unit.dimension === "volume" && density;
  if (need.unit.dimension !== dimension && !volume) {
    throw new InputError("DIMENSION_MISMATCH", "Use a need in the comparison dimension.", "need", 422);
  }
  const target = volume ? need.total.mul(volume) : need.total;
  const unit = volume ? factor(need.unit).mul(volume) : factor(need.unit);
  // A common integer scale preserves fractional pack sizes without a dense array per gram.
  const scale = offers.reduce((product, offer) => product * offer.total.d, target.d);
  const scaled = (amount: Fraction) => amount.n * (scale / amount.d);
  const required = scaled(target);
  const minor = 10n ** BigInt(options.minor);
  const price = (cost: bigint) => {
    const amount = new Fraction(cost, minor);
    return { total_cost: responseNumber(amount, "pack-price", options), total_cost_exact: amount.fixed(options.minor), formatted_total_cost: formatted(amount, options) };
  };
  const summary = (plan: Plan) => ({
    packs_needed: plan.packs, ...price(plan.cost),
    leftover: responseNumber(new Fraction(plan.amount - required, scale).div(unit)), leftover_unit: need.unit.id,
  });

  let states = new Map<bigint, Plan>([[0n, { amount: 0n, cost: 0n, packs: 0 }]]);
  let best: Plan | undefined;
  const individual = [];
  for (const [index, offer] of offers.entries()) {
    const size = scaled(offer.total);
    const count = (required + size - 1n) / size;
    if (count > BigInt(budget.quantities)) tooLarge();
    const limit = Number(count);
    budget.quantities -= limit;
    const choice = (packs: number): Selection => {
      const cost = offer.deal.totalFor(packs);
      return { offer: index, packs, cost: cost.n * (minor / cost.d), amount: size * BigInt(packs) };
    };
    // Only a multi-price promotion can lower the total beyond the first covering count.
    const group = offer.deal.bundleSize;
    let alone = choice(limit);
    if (limit % group) {
      const bundle = choice(Math.ceil(limit / group) * group);
      if (better(bundle, alone)) alone = bundle;
    }
    individual.push(summary(alone));
    if (better(alone, best)) best = { ...alone, choice: alone };

    const next = new Map(states);
    for (let packs = 1; packs < limit; packs++) {
      const add = choice(packs);
      for (const previous of states.values()) {
        if (--budget.transitions < 0) tooLarge();
        const cost = previous.cost + add.cost;
        if (cost > best!.cost) continue;
        const amount = previous.amount + add.amount;
        const plan = { cost, amount, packs: previous.packs + packs, previous, choice: add };
        if (amount >= required) {
          if (better(plan, best)) best = plan;
        } else if (better(plan, next.get(amount))) next.set(amount, plan);
      }
    }
    states = next;
  }

  const purchases = [];
  for (let plan = best; plan?.choice; plan = plan.previous) {
    const { offer, packs, cost } = plan.choice;
    purchases.push({ label: offers[offer].label, packs, ...price(cost) });
  }
  return {
    individual,
    need: { quantity: responseNumber(need.total.div(factor(need.unit))), unit: need.unit.id, total_base: responseNumber(target), base_unit: bases[dimension] },
    cheapest_plan: { ...summary(best!), purchases: purchases.reverse() },
  };
}
