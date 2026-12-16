const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../app/actions/auth.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

function signupAction() {
  const exportsObject = {};
  let signups = 0;
  const query = {
    select: () => query,
    ilike: () => query,
    limit: async () => ({ data: [] }),
  };
  vm.runInNewContext(compiled, {
    exports: exportsObject,
    require: (name) => {
      if (name === "@/utils/supabase/server") {
        return {
          createClient: async () => ({
            from: () => query,
            auth: {
              signUp: async () => {
                signups++;
                return { error: null };
              },
            },
          }),
        };
      }
      if (name === "next/navigation") return { redirect: () => {} };
      throw new Error(`Unexpected dependency: ${name}`);
    },
    URL,
  });
  return { signup: exportsObject.signup, signupCount: () => signups };
}

test("signup requires explicit acceptance before contacting the auth provider", async () => {
  const { signup, signupCount } = signupAction();
  for (const acceptance of [undefined, false, "true"]) {
    const result = await signup("fr", "test@example.com", "password", "Test", "https://vendsmoi.fr", acceptance);
    assert.equal(result.error, "termsRequired");
  }
  assert.equal(signupCount(), 0);

  const result = await signup("fr", "test@example.com", "password", "Test", "https://vendsmoi.fr", true);
  assert.equal(result.error, null);
  assert.equal(signupCount(), 1);
});
