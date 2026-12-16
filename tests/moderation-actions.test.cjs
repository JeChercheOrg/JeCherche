const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const { runInNewContext } = require("node:vm");
const { createClient } = require("@supabase/supabase-js");
const react = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const ts = require("typescript");

function compile(file) {
  return ts.transpileModule(readFileSync(join(__dirname, "..", file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
}

function load(code, modules = {}, globals = {}) {
  const exports = {};
  runInNewContext(code, { exports, require: (name) => modules[name], ...globals });
  return exports;
}

const validation = load(compile("lib/action-validation.ts"));
const moderation = load(compile("lib/moderation.ts"), { "@/lib/action-validation": validation });
const actions = compile("app/actions/moderation.ts");
const id = "10000000-0000-0000-0000-000000000001";

function fixture({ enabled = true, user = { id }, code } = {}) {
  const inserts = [];
  let queries = 0;
  const supabase = {
    from(table) {
      queries += 1;
      assert.equal(table, "moderation_reports");
      return {
        async insert(payload) {
          inserts.push({ ...payload });
          return { error: code ? { code, message: "private database detail" } : null };
        },
      };
    },
  };
  return {
    inserts,
    queryCount: () => queries,
    ...load(actions, {
      "@/lib/action-validation": validation,
      "@/lib/moderation": moderation,
      "@/lib/moderation-server": {
        moderationEnabled: () => enabled,
        getModerationSession: async () => ({ supabase, user }),
      },
      "next/cache": {},
    }),
  };
}

function reportForm(reason = "spam", details = "  texte  ") {
  const form = new FormData();
  form.set("reason", reason);
  form.set("details", details);
  form.set("reporter_id", "client-controlled");
  return form;
}

test("disabled, signed-out and malformed submissions never write", async () => {
  for (const [options, type, target, form, expected] of [
    [{ enabled: false }, "listing", id, reportForm(), "unavailable"],
    [{ user: null }, "listing", id, reportForm(), "unavailable"],
    [{}, "message", id, reportForm(), "invalid"],
    [{}, "offer", "not-a-uuid", reportForm(), "invalid"],
    [{}, "profile", id, reportForm("unknown"), "invalid"],
    [{}, "profile", id, reportForm("spam", "a".repeat(501)), "invalid"],
  ]) {
    const f = fixture(options);
    assert.equal(await f.submitModerationReport(type, target, null, form), expected);
    assert.equal(f.queryCount(), 0);
  }
});

test("only permitted fields reach the database and storage errors are not sent to users", async () => {
  for (const [code, expected] of [
    [undefined, "saved"], ["PGRST205", "unavailable"], ["23505", "duplicate"], ["42501", "rejected"],
  ]) {
    const f = fixture({ code });
    assert.equal(await f.submitModerationReport("offer", id, null, reportForm()), expected);
    assert.deepEqual(f.inserts, [{ target_type: "offer", target_id: id, reason: "spam", details: "texte" }]);
  }
});

test("user_metadata admin never authorizes reviewing a report", async () => {
  const f = fixture({ user: { id, user_metadata: { role: "admin" } } });
  assert.equal(await f.markModerationReportReviewed(id), "failed");
  assert.equal(f.queryCount(), 0);
});

const server = compile("lib/moderation-server.ts");
const link = compile("components/report-link.tsx");

function linkFixture({ enabled = true, user = { id }, status = 200 } = {}) {
  const requests = [];
  const supabase = createClient("http://127.0.0.1:9", "fixture", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: async (url, options) => {
        requests.push({ url: new URL(url), method: options.method });
        return new Response(null, { status });
      },
    },
  });
  supabase.auth.getUser = async () => ({ data: { user }, error: null });
  const { ReportLink } = load(link, {
    "react/jsx-runtime": require("react/jsx-runtime"),
    "next/link": { default: "a" },
    "@/lib/moderation-server": load(server, {
      react,
      "@/utils/supabase/server": { createClient: async () => supabase },
    }, { process: { env: enabled ? { MODERATION_REPORTS_ENABLED: "true" } : {} } }),
  });
  return { ReportLink, requests };
}

test("report links stay hidden without a session, activation, or an available table", async () => {
  for (const [options, expectedRequests] of [
    [{ user: null }, 0],
    [{ user: { id, is_anonymous: true } }, 0],
    [{ enabled: false }, 0],
    [{ status: 404 }, 2],
  ]) {
    const { ReportLink, requests } = linkFixture(options);
    for (const type of ["listing", "profile"]) {
      assert.equal(await ReportLink({ locale: "fr", type, id }), null);
    }
    assert.equal(requests.length, expectedRequests);
  }
});

test("available report links lead to the right localized form after a read-only probe", async () => {
  const { ReportLink, requests } = linkFixture();
  for (const type of ["listing", "profile"]) {
    const markup = renderToStaticMarkup(await ReportLink({ locale: "en", type, id }));
    assert.ok(markup.includes(`href="/en/signalement/${type}/${id}"`));
  }
  assert.ok(requests.length > 0);
  for (const { method, url } of requests) {
    assert.equal(method, "HEAD");
    assert.equal(url.pathname, "/rest/v1/moderation_reports");
  }
});
