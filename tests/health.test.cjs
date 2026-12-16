const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../app/api/health/route.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

function handler(error, env = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "test",
}) {
  const exportsObject = {};
  const query = {
    select: () => query,
    limit: () => query,
    abortSignal: async () => ({ error }),
  };
  vm.runInNewContext(compiled, {
    exports: exportsObject,
    require: (name) => {
      assert.equal(name, "@supabase/supabase-js");
      return { createClient: () => ({ from: () => query }) };
    },
    process: { env },
    Response,
    AbortSignal,
  });
  return exportsObject.GET;
}

test("health reports success when the database responds", async () => {
  const response = await handler(null)();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { status: "ok", database: "ok" });
});

test("health reports database or configuration failure without exposing details", async () => {
  for (const get of [handler(new Error("secret")), handler(null, {})]) {
    const response = await get();
    assert.equal(response.status, 503);
    const body = await response.text();
    assert.ok(!body.includes("secret"));
  }
});
