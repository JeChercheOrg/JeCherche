const assert = require("node:assert/strict");
const { File } = require("node:buffer");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../app/actions/account.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

function setup({ invalid = false, updateError = false } = {}) {
  const calls = [];
  const db = {
    auth: { getUser: async () => ({ data: { user: { id: "user" } } }) },
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: { avatar_path: "user/old.png" } }) }) }),
      upsert: async () => {
        calls.push("update");
        return { error: updateError ? new Error("failed") : null };
      },
    }),
    storage: {
      from: () => ({
        upload: async (name, data, options) => {
          calls.push({ upload: name, data, contentType: options.contentType });
          return { error: null };
        },
        remove: async (paths) => {
          calls.push({ remove: paths[0] });
          return { error: null };
        },
      }),
    },
  };
  const exportsObject = {};
  vm.runInNewContext(compiled, {
    exports: exportsObject,
    crypto: { randomUUID: () => "new-avatar" },
    require: (name) => {
      if (name === "@/utils/supabase/server") return { createClient: async () => db };
      if (name === "@/lib/image-processing.server") {
        return {
          processUploadedImage: async () => invalid
            ? { ok: false, reason: "invalid-image" }
            : { ok: true, data: "processed", extension: "png", contentType: "image/png" },
        };
      }
      if (name === "next/navigation") return { redirect: () => {} };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  const avatar = new File(["input"], "avatar.png", { type: "image/png" });
  return { update: () => exportsObject.updateProfile("fr", { get: () => avatar }), calls };
}

test("avatar upload rejects invalid images before changing the profile or storage", async () => {
  const { update, calls } = setup({ invalid: true });
  const result = await update();
  assert.equal(result.error, "avatarFormatError");
  assert.equal(calls.length, 0);
});

test("avatar replacement uploads processed data before removing the previous file", async () => {
  const { update, calls } = setup();
  const result = await update();
  assert.equal(result.success, true);
  assert.equal(calls[0].upload, "user/avatar_new-avatar.png");
  assert.equal(calls[0].data, "processed");
  assert.equal(calls[0].contentType, "image/png");
  assert.equal(calls[1], "update");
  assert.equal(calls[2].remove, "user/old.png");
});

test("failed profile update removes the new file without deleting the old avatar", async () => {
  const { update, calls } = setup({ updateError: true });
  const result = await update();
  assert.equal(result.error, "errorGeneric");
  assert.equal(calls[2].remove, "user/avatar_new-avatar.png");
  assert.ok(!calls.some((call) => call.remove === "user/old.png"));
});
