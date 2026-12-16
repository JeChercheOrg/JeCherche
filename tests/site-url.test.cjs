const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../lib/constants.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

function siteUrl(value) {
  const exportsObject = {};
  vm.runInNewContext(compiled, {
    exports: exportsObject,
    process: { env: { NEXT_PUBLIC_SITE_URL: value } },
  });
  return exportsObject.SITE_URL;
}

test("the production domain is canonicalized without www and uses HTTPS", () => {
  assert.equal(siteUrl(undefined), "https://vendsmoi.fr");
  assert.equal(siteUrl("http://www.vendsmoi.fr/"), "https://vendsmoi.fr");
  assert.equal(siteUrl("https://www.vendsmoi.fr"), "https://vendsmoi.fr");
});

test("other configured origins remain available for previews", () => {
  assert.equal(siteUrl("https://preview.example.com/"), "https://preview.example.com");
});
