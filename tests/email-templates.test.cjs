const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(
  path.join(__dirname, "../lib/email-templates.ts"),
  "utf8"
);
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, {
  exports: exportsObject,
  require: (name) => {
    assert.equal(name, "./constants");
    return { SITE_URL: "https://vendsmoi.fr", SITE_NAME: "VendsMoi" };
  },
  URL,
  Intl,
});

test("notification emails escape user-supplied content in HTML", () => {
  const malicious = '<img src=x onerror="alert(1)">';
  const url = "https://vendsmoi.fr/fr/listings/example";
  const emails = [
    exportsObject.newOfferEmail(malicious, 1000, malicious, url),
    exportsObject.newMessageEmail(malicious, malicious, url),
    exportsObject.offerAcceptedEmail(malicious, 1000, url),
    exportsObject.listingAcceptedEmail(malicious, 1000, malicious, url),
    exportsObject.offerRejectedEmail(malicious, url),
    exportsObject.favoritePriceChangedEmail(malicious, 0, 1000, url),
    exportsObject.favoriteStatusChangedEmail(malicious, "found", url),
  ];

  for (const email of emails) {
    assert.ok(!email.html.includes(malicious));
    assert.ok(email.html.includes("&lt;img"));
    assert.ok(email.text.includes(malicious));
    assert.ok(email.text.includes(url));
  }
});

test("notification links reject unsafe protocols and escape attributes", () => {
  const unsafe = exportsObject.offerRejectedEmail("Annonce", "javascript:alert(1)");
  assert.ok(!unsafe.html.includes("javascript:"));
  assert.ok(!unsafe.text.includes("javascript:"));
  assert.ok(unsafe.html.includes('href="https://vendsmoi.fr"'));

  const safe = exportsObject.offerRejectedEmail(
    "Annonce",
    'https://vendsmoi.fr/fr/listings?id=1&next="x"'
  );
  assert.ok(safe.html.includes("&amp;"));
  assert.ok(!safe.html.includes('&next="x"'));
});
