import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import app from "../src/index.ts";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const links = [...read("README.md").matchAll(/!\[([^\]]*)\]\((docs\/images\/[^)]+\.svg)\)/g)];
const base = "https://unitprice.nuttakul-sv.workers.dev/v1/compare?";

async function compare(url) {
  const response = await app.request(url);
  expect(response.status).toBe(200);
  return response.json();
}

// Node has no built-in XML parser. ElementTree also decodes entities and joins nested tspans.
function inspect(svg) {
  const code = `
import json, sys, xml.etree.ElementTree as ET
root = ET.fromstring(sys.stdin.buffer.read())
assert root.tag == "{http://www.w3.org/2000/svg}svg" and root.get("role") == "img"
title, desc = root.attrib["aria-labelledby"].split()
for tag, key in [("title", title), ("desc", desc)]:
    node = root.find("{*}" + tag)
    assert node.get("id") == key and node.text.strip()
for node in root.iter():
    assert node.tag.split("}")[-1].lower() not in ("script", "foreignobject", "metadata")
    for key, value in node.attrib.items():
        if key.split("}")[-1].lower() == "href":
            assert value.startswith("#") and root.find(".//*[@id='%s']" % value[1:]) is not None
print(json.dumps({n.get("id"): "".join(n.itertext()).strip() for n in root.iter() if n.get("id")}))
`;
  return JSON.parse(execFileSync("python3", ["-c", code], { input: svg, encoding: "utf8" }));
}

it("keeps the README illustrations accessible, self-contained and consistent with live calculations", async () => {
  const images = {};
  for (const [, alt, path] of links) {
    const svg = read(path);
    expect(alt.trim()).not.toBe("");
    expect(Buffer.byteLength(svg)).toBeLessThan(60_000);
    expect(svg).not.toMatch(/@import|<!DOCTYPE|url\((?!#)/i);
    images[path.split("/").pop()] = inspect(svg);
  }

  const hero = images["hero.svg"];
  const url = hero["request-url"];
  expect(url).toBe(base + "offer=3@750g&offer=3.80@1kg&currency=USD");
  const data = await compare(url);
  expect(JSON.parse(hero.response)).toEqual({
    per: data.per, cheapest: data.cheapest, verdict: data.verdict,
    savings: { percent: data.savings.percent, formatted_per_unit: data.savings.formatted_per_unit },
  });
  expect(hero.verdict).toBe(data.verdict);
  for (const offer of data.offers) {
    const id = offer.label.toLowerCase();
    expect(hero["pack-" + id]).toBe(offer.size_per_item + " " + offer.unit);
    expect(hero["price-" + id].split(/\s+/)).toEqual([offer.label, offer.formatted_total, offer.formatted_unit_price, "/", data.per]);
  }

  const planner = images["how-it-works.svg"];
  const mix = await compare(base + "offer=3@750g&offer=4.50@1250g&need=2kg&locale=de-DE&currency=EUR");
  expect(planner.heading).toContain("need=" + mix.need.quantity + mix.need.unit);
  for (const offer of mix.offers) {
    expect(planner["shelf-prices"]).toContain(offer.size_per_item + " " + offer.unit);
    expect(planner["shelf-prices"]).toContain(offer.formatted_total);
    const single = planner["only-" + offer.label.toLowerCase()];
    expect(single).toContain(offer.packs_needed + " × " + offer.label);
    expect(single).toContain(offer.formatted_total_cost);
  }
  const plan = mix.cheapest_plan;
  expect(planner["cheapest-plan"]).toContain(plan.formatted_total_cost);
  expect(planner["cheapest-plan"]).toContain(plan.purchases.map(p => p.label).join(" + "));
  expect(planner["cheapest-plan"]).toContain(plan.leftover + " " + plan.leftover_unit + " left over");

  for (const [id, query] of [
    ["mainland-china", "offer=11@2斤&offer=10@1kg&region=CN&locale=zh-CN&currency=CNY"],
    ["taiwan", "offer=110@2斤&offer=100@1kg&region=TW&locale=zh-TW&currency=TWD"],
  ]) {
    const market = await compare(base + query);
    const panel = images["regions.svg"][id];
    expect(panel).toContain(market.verdict);
    expect(panel).toContain(market.offers[0].total_base + " " + market.offers[0].base_unit);
    for (const offer of market.offers) {
      expect(panel).toContain(offer.formatted_total);
      expect(panel).toContain(offer.formatted_unit_price);
    }
  }
});
