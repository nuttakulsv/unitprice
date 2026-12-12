using Workerd = import "/workerd/workerd.capnp";

const config :Workerd.Config = (
  services = [(name = "unitprice", worker = (
    compatibilityDate = "2026-12-11",
    modules = [
      (name = "test.mjs", esModule = embed "workerd.mjs"),
      (name = "index.js", esModule = embed "../.wrangler/check/index.js"),
      (name = "workloads.mjs", esModule = embed "workloads.mjs")
    ]
  ))]
);
