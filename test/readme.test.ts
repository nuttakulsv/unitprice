import { expect, it } from "vitest";
import app from "../src/index.ts";
import readme from "../README.md?raw";
import { openapi } from "../src/openapi.ts";

it("keeps all three quick-start responses identical to real responses", async () => {
  const section = readme.split("## Quick start")[1].split("## Endpoint reference")[0];
  const examples = [...section.matchAll(/curl "\$BASE([^"\n]+)"\n```\s+```json\n([\s\S]*?)\n```/g)];
  expect(examples).toHaveLength(3);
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
