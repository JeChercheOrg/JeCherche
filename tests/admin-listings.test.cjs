const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const { runInNewContext } = require("node:vm");
const { createClient } = require("@supabase/supabase-js");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const ts = require("typescript");

const source = readFileSync(join(__dirname, "../app/[locale]/admin/page.tsx"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function fixture({ listings = [], fail = false } = {}) {
  const requests = [];
  const cards = [];
  const supabase = createClient("https://example.invalid", "test-key", {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      async fetch(url) {
        const request = new URL(url);
        requests.push(request);
        if (request.pathname === "/rest/v1/listings") {
          if (fail || request.searchParams.get("select").includes("profiles:")) {
            return Response.json({ code: "PGRST200", message: "Invalid relationship" }, { status: 400 });
          }
          return Response.json(listings);
        }
        assert.equal(request.pathname, "/rest/v1/profiles");
        return Response.json([{ id: "buyer-a", display_name: "Test buyer" }]);
      },
    },
  });
  supabase.auth.getUser = async () => ({ data: { user: { app_metadata: { role: "admin" } } } });

  const modules = {
    "react/jsx-runtime": require("react/jsx-runtime"),
    "next/link": { default: ({ children }) => children },
    "lucide-react": { Shield: () => null, Search: () => null },
    "next-intl/server": {
      setRequestLocale: () => {},
      getTranslations: async () => key => key,
      getFormatter: async () => ({
        number: value => `€${value.toFixed(2)}`,
        dateTime: value => value.toISOString().slice(0, 10),
      }),
    },
    "@/utils/supabase/server": { createClient: async () => supabase },
    "@/lib/moderation-server": { moderationEnabled: () => false },
    "./admin-listing-card": {
      AdminListingCard(props) {
        cards.push(props);
        return React.createElement("article", null, props.listing.title);
      },
    },
  };
  const exports = {};
  runInNewContext(compiled, { exports, require: name => modules[name] });
  const renderPage = async (filters = {}) => renderToStaticMarkup(await exports.default({
    params: Promise.resolve({ locale: "fr" }),
    searchParams: Promise.resolve(filters),
  }));
  return { renderPage, requests, cards };
}

test("admin listings use a separate author lookup and render even without a profile", async () => {
  const rows = [
    { id: "1", user_id: "buyer-a", title: "Console portable" },
    { id: "2", user_id: "buyer-b", title: "Console de salon" },
    { id: "3", user_id: "buyer-a", title: "Console rétro" },
  ].map(row => ({ ...row, price: 2500, created_at: "2026-12-15T12:00:00Z", status: "active" }));
  const { renderPage, requests, cards } = fixture({ listings: rows });

  const markup = await renderPage({ status: "active", q: "Console" });
  assert.match(markup, /Console portable/);
  assert.match(markup, /Console de salon/);
  assert.equal(requests.length, 2);
  assert.equal(requests[0].searchParams.get("status"), "eq.active");
  assert.equal(requests[0].searchParams.get("title"), "ilike.%Console%");
  assert.equal(requests[1].searchParams.get("id"), "in.(buyer-a,buyer-b)");
  assert.deepEqual(cards.map(card => card.authorName), ["Test buyer", "unknownAuthor", "Test buyer"]);
  assert.equal(cards[0].priceLabel, "€25.00");
  assert.equal(cards[0].dateLabel, "2026-12-15");
  assert.ok(cards.every(card => Object.values(card).every(value => typeof value !== "function")));
});

test("a failed admin listings query is not reported as an empty catalog", async () => {
  const { renderPage, requests } = fixture({ fail: true });

  await assert.rejects(renderPage(), /Could not load admin listings/);
  assert.equal(requests.length, 1);
});
