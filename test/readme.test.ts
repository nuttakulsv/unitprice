import { expect, it } from "vitest";
import app from "../src/index.ts";
import readme from "../README.md?raw";
import { openapi } from "../src/openapi.ts";
import { bases, dimensions, units } from "../src/lib/units.ts";

it("keeps all five quick-start responses identical to real responses", async () => {
  const section = readme.split("## Quick start")[1].split("## Endpoint reference")[0];
  const examples = [...section.matchAll(/curl "\$BASE([^"\n]+)"\n```\s+```json\n([\s\S]*?)\n```/g)];
  expect(examples).toHaveLength(5);
  for (const [, path, output] of examples) {
    const response = await app.request(path);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(JSON.parse(output));
  }
});

it.each([
  ["/v1/health", "/v1/health"],
  ["/v1/parse", "/v1/parse?text=6x330ml"],
  ["/v1/units", "/v1/units?dimension=mass"],
  ["/v1/unit-price", "/v1/unit-price?price=3&size=750g&currency=USD"],
  ["/v1/compare", "/v1/compare?offer=3@750g&offer=3.80@1kg"],
  ["/v1/deal", "/v1/deal?price=2.5&deal=bxgy:2,1&qty=3"],
  ["/v1/convert", "/v1/convert?value=2&from=lb&to=kg"],
  ["/v1/shrink", "/v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g"],
] as const)("keeps the OpenAPI example current for %s", async (path, request) => {
  const example = openapi.paths[path].get.responses["200"].content["application/json"].example;
  expect(example).toBeDefined();
  const response = await app.request(request);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(example);
});

it("checks every JSON/text operation example against its exact documented request", async () => {
  for (const [path, item] of Object.entries(openapi.paths)) {
    for (const [method, operation] of Object.entries(item)) {
      if (!("parameters" in operation)) continue;
      const content = Object.values(operation.responses["200"].content)[0];
      if (content.example === undefined) continue;
      const request = openapi["x-example-requests"][`${method.toUpperCase()} ${path}`];
      expect(request, path).toBeDefined();
      const response = await app.request("https://unitprice.nuttakul-sv.workers.dev" + request.path, method === "post" ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request.body) } : {});
      expect(response.status, path).toBe(200);
      if (response.headers.get("Content-Type")?.startsWith("application/json")) expect(await response.json(), path).toEqual(content.example);
      else expect(await response.text(), path).toBe(content.example);
      if ("requestBody" in operation) {
        const body = operation.requestBody as { content: Record<string, { example: unknown }> };
        expect(body.content["application/json"].example).toEqual(request.body);
      }
    }
  }
  for (const example of openapi["x-examples"]) {
    const response = await app.request(example.path);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(example.response);
  }
});

it("keeps the README unit-coverage table in sync with every dimension and system", () => {
  for (const dimension of dimensions) {
    const selected = units.filter(unit => unit.dimension === dimension);
    const counts = [dimension, bases[dimension], selected.length, ...["metric", "us", "imperial", "troy", "traditional", "si", "iec"].map(system => selected.filter(unit => unit.system === system).length)];
    expect(readme).toContain("| " + counts.join(" | ") + " |");
  }
});
