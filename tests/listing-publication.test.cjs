const assert = require("node:assert/strict");
const { File } = require("node:buffer");
const { randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const sharp = require("sharp");
const ts = require("typescript");

function compile(file) {
  const source = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
  return ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
}

function load(compiled, imports = {}) {
  const exports = {};
  vm.runInNewContext(compiled, {
    exports,
    crypto: { randomUUID },
    require(name) {
      assert.ok(Object.hasOwn(imports, name), `Unexpected dependency: ${name}`);
      return imports[name];
    },
  });
  return exports;
}

const policy = load(compile("lib/listing-policy.ts"));
const imageProcessing = load(compile("lib/image-processing.server.ts"), {
  "server-only": {},
  "node:buffer": require("node:buffer"),
  sharp,
});
const valuesPath = "app/[locale]/listings/create/listing-form-values";
const values = load(compile(`${valuesPath}.ts`));
const action = compile("app/actions/listings.ts");
const category = { id: "bikes", name: "Bicycles", name_fr: "Vélos" };
const description = "Je cherche un vélo de ville avec garde-boue, pour mes trajets quotidiens.";
const solidImage = (width = 32, height = 16) => sharp({
  create: { width, height, channels: 3, background: "blue" },
});

function setup({ failUpload = false } = {}) {
  const records = [];
  const db = {
    auth: { getUser: async () => ({ data: { user: { id: "buyer" } } }) },
    from(table) {
      if (table === "listing_images") {
        return { insert: async (rows) => { records.push(["insert-images", rows]); return { error: null }; } };
      }
      assert.equal(table, "listings");
      return {
        insert(row) {
          records.push(["insert", row]);
          return { select: () => ({ single: async () => ({ data: { id: "listing" } }) }) };
        },
        delete: () => ({ eq: async (_key, id) => records.push(["delete", id]) }),
      };
    },
    storage: {
      from(bucket) {
        assert.equal(bucket, "listing-images");
        return {
          upload: async (key, data, options) => {
            records.push(["upload", key, data, options]);
            return { error: failUpload };
          },
        };
      },
    },
  };
  const { createListing } = load(action, {
    "@/utils/supabase/server": { createClient: async () => db },
    "next/navigation": {},
    "next/cache": {},
    "@/lib/listing-catalog": { getListingCatalog: async () => policy.createListingPolicy([], [category], 0) },
    "@/lib/listing-policy": policy,
    "@/lib/image-processing.server": imageProcessing,
    [`@/${valuesPath}`]: values,
    "@/lib/favorite-notifications": {},
  });
  const form = new FormData();
  form.set("title", "Vélo de ville taille M");
  form.set("description", description);
  form.set("category_id", category.id);
  return { createListing, form, records };
}

test("publishes without photos and stores an unset budget using the existing zero value", async () => {
  const { createListing, form, records } = setup();
  const result = await createListing(form);

  assert.equal(result.listingId, "listing");
  assert.equal(records.length, 1);
  assert.equal(records[0][1].price, 0);
});

test("accepts a localized budget and exact text limits, but rejects excess and invalid budget before writing", async () => {
  const { createListing, form, records } = setup();
  form.set("title", "🚲".repeat(90));
  form.set("description", "x".repeat(2000));
  form.set("price", "120,45");

  assert.equal((await createListing(form)).listingId, "listing");
  assert.equal(records[0][1].price, 12045);

  form.set("title", "🚲".repeat(91));
  form.set("description", "x".repeat(2001));
  form.set("price", "120.45€");
  const { fieldErrors } = await createListing(form);
  assert.equal(fieldErrors.title, "listingTitleTooLong");
  assert.equal(fieldErrors.description, "listingDescriptionTooLong");
  assert.equal(fieldErrors.price, "listingBudgetInvalid");
  assert.equal(records.length, 1);
});

test("rejects an undecodable photo before inserting the request even if earlier photos are valid", async () => {
  const { createListing, form, records } = setup();
  const jpeg = await solidImage().jpeg().toBuffer();
  form.append("images", new File([jpeg], "valid.jpg", { type: "image/jpeg" }));
  form.append("images", new File([jpeg.subarray(0, 16)], "truncated.jpg", { type: "image/jpeg" }));

  assert.equal((await createListing(form)).fieldErrors.images, "imageFormatError");
  assert.equal(records.length, 0);
});

test("does not confirm publication if the photo upload fails, and rolls back the request", async () => {
  const { createListing, form, records } = setup({ failUpload: true });
  form.append("images", new File([await solidImage().png().toBuffer()], "photo.png", { type: "image/png" }));

  const result = await createListing(form);
  assert.equal(result.listingId, undefined);
  assert.equal(result.error, "errorGeneric");
  assert.deepEqual(records.map(([operation]) => operation), ["insert", "upload", "delete"]);
});

test("uploads the resized, metadata-free bytes with the decoded format, not the original file", async () => {
  const { createListing, form, records } = setup();
  const jpeg = await solidImage(2400, 1200).jpeg().withMetadata().toBuffer();
  assert.ok((await sharp(jpeg).metadata()).exif, "fixture contains EXIF metadata");
  form.append("images", new File([jpeg], "untrusted-name.webp", { type: "image/jpeg" }));

  assert.equal((await createListing(form)).listingId, "listing");
  const [, key, uploaded, options] = records.find(([operation]) => operation === "upload");
  assert.match(key, /\.jpg$/);
  assert.equal(options.contentType, "image/jpeg");
  assert.ok(Buffer.isBuffer(uploaded));
  const metadata = await sharp(uploaded).metadata();
  assert.equal(metadata.format, "jpeg");
  assert.equal(metadata.width, 1920);
  assert.equal(metadata.exif, undefined);
  assert.equal(records.find(([operation]) => operation === "insert-images")[1][0].storage_path, key);
});
