const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../lib/listing-policy.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const policyModule = {};
vm.runInNewContext(compiled, { exports: policyModule });
const { createListingPolicy, isProhibitedListing } = policyModule;

const category = {
  id: "games", name: "Video Games", name_fr: "Jeux vidéo",
  name_es: "Videojuegos", name_de: "Videospiele",
};
const now = Date.parse("2026-12-16T00:00:00Z");
const listing = {
  id: "one", title: "Je cherche Zelda", description: "Je cherche la cartouche originale en bon état.",
  category_id: category.id, status: "active", created_at: "2026-11-17T00:00:00Z",
};

test("moderation blocks prohibited accounts across locales without blocking video games", () => {
  for (const title of ["Compte TikTok monétisé", "Fortnite game account", "Cuenta de Instagram", "TikTok-Konto"]) {
    const row = { ...listing, title };
    const policy = createListingPolicy([row], [category], now);
    assert.equal(policy.errorsFor(row, row.id).title, "listingProhibited", title);
    assert.equal(policy.isPublicDetail(row), false, title);
  }
  assert.equal(isProhibitedListing(listing, category), false);
  assert.equal(isProhibitedListing(listing, { ...category, name_fr: "Armes" }), true);
  assert.equal(isProhibitedListing({ ...listing, description: "Recherche de données personnelles" }, category), true);
});

test("publication rejects incomplete, invalid-category and duplicate demands without counting the edited demand itself", () => {
  const policy = createListingPolicy([listing], [category], now);
  assert.equal(Object.keys(policy.errorsFor(listing, listing.id)).length, 0);
  assert.equal(policy.errorsFor({ ...listing, title: ` ${listing.title} ` }).title, "listingDuplicate");
  const invalid = { ...listing, title: "Court", description: "  ", category_id: "missing" };
  assert.equal(policy.errorsFor(invalid).title, "listingTitleTooShort");
  assert.equal(policy.errorsFor(invalid).description, "listingDescriptionTooShort");
  assert.equal(policy.errorsFor(invalid).category_id, "listingCategoryInvalid");
  assert.equal(policy.isDiscoverable(invalid), false);
  const copy = { ...listing, id: "two" };
  const duplicatePolicy = createListingPolicy([listing, copy], [category], now);
  assert.equal(duplicatePolicy.isDiscoverable(listing), false);
  assert.equal(duplicatePolicy.isDiscoverable(copy), false);
});

test("expiry and status remove listings from discovery but keep permitted archive details", () => {
  const policy = createListingPolicy([listing], [category], now);
  assert.equal(policy.isDiscoverable(listing), true);
  const stillValid = { ...listing, created_at: new Date(now - 364 * 24 * 60 * 60 * 1000).toISOString() };
  assert.equal(policy.isDiscoverable(stillValid), true);
  const expired = { ...listing, created_at: new Date(now - 365 * 24 * 60 * 60 * 1000).toISOString() };
  assert.equal(policy.isDiscoverable(expired), false);
  assert.equal(policy.isPublicDetail(expired), true);
  const found = { ...listing, status: "found" };
  assert.equal(policy.isDiscoverable(found), false);
  assert.equal(policy.isDiscoverable(found, true), true);
  assert.equal(policy.isPublicDetail({ ...listing, status: "pending" }), false);
});

test("the catalogue avoids an empty extra request but checks duplicates beyond a capped page", async () => {
  const catalogSource = fs.readFileSync(path.join(__dirname, "../lib/listing-catalog.ts"), "utf8");
  const catalogJs = ts.transpileModule(catalogSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const current = { ...listing, created_at: new Date().toISOString() };
  const expiredCopy = { ...listing, id: "two", created_at: "2020-01-01T00:00:00Z" };

  async function loadCatalog(rows) {
    const calls = [];
    const tables = { categories: [category], listings: rows };
    const supabase = {
      from(table) {
        let cursor;
        let exact;
        return {
          select(_columns, options) { exact = options?.count === "exact"; return this; },
          order() { return this; },
          limit() { return this; },
          gt(_column, id) { cursor = id; return this; },
          async then(resolve) {
            calls.push([table, cursor]);
            const remaining = tables[table].filter((row) => cursor === undefined || row.id > cursor);
            return resolve({ data: remaining.slice(0, 1), error: null, count: exact ? remaining.length : null });
          },
        };
      },
    };
    const exports = {};
    vm.runInNewContext(catalogJs, {
      exports,
      require(name) {
        if (name === "react") return { cache: (fn) => fn };
        if (name === "@/utils/supabase/server") return { createClient: async () => supabase };
        if (name === "@/lib/listing-policy") return policyModule;
        throw new Error(`Unexpected dependency: ${name}`);
      },
    });
    return { catalog: await exports.getListingCatalog(), calls };
  }

  const single = await loadCatalog([current]);
  assert.equal(single.calls.length, 2);
  assert.equal(single.catalog.publicRows.length, 1);
  const paginated = await loadCatalog([current, expiredCopy]);
  assert.ok(paginated.calls.some(([table, cursor]) => table === "listings" && cursor === current.id));
  assert.equal(paginated.catalog.errorsFor(current, current.id).title, "listingDuplicate");
  assert.equal(paginated.catalog.publicRows.length, 0);
});
