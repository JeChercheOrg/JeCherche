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
  const source = fs.readFileSync(path.join(__dirname, "..", `${file}.ts`), "utf8");
  return ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
}

function load(source, imports = {}) {
  const exports = {};
  vm.runInNewContext(source, {
    exports,
    crypto: { randomUUID },
    require(name) {
      assert.ok(Object.hasOwn(imports, name), `Unexpected dependency: ${name}`);
      return imports[name];
    },
  });
  return exports;
}

const action = compile("app/actions/listings");
const policy = load(compile("lib/listing-policy"));
const imageProcessing = load(compile("lib/image-processing.server"), {
  "server-only": {},
  "node:buffer": require("node:buffer"),
  sharp,
});
const valuesPath = "app/[locale]/listings/create/listing-form-values";
const values = load(compile(valuesPath));
const catalog = policy.createListingPolicy([], [{ id: "bikes", name: "Bicycles" }], 0);
const redirect = new Error("redirect");
const oldPhoto = {
  id: "old-photo",
  listing_id: "listing",
  storage_path: "buyer/listing/old.png",
  position: 0,
  created_at: "2026-01-01T10:00:00Z",
};

async function png() {
  const data = await sharp({
    create: { width: 40, height: 24, channels: 3, background: "blue" },
  }).png().withMetadata().toBuffer();
  return new File([data], "untrusted-name.jpg", { type: "image/png" });
}

async function setup({ failUploadAt, failPhotoInsert, failPhotoDelete, concurrentEdit } = {}) {
  const calls = [];
  const uploads = [];
  const initial = {
    id: "listing",
    user_id: "buyer",
    updated_at: "2026-01-01T10:00:00Z",
    title: "Vélo pliable",
    price: 10000,
  };
  const listing = { ...initial };
  const rows = new Map([[oldPhoto.id, oldPhoto]]);
  const objects = new Set([oldPhoto.storage_path]);
  const db = {
    auth: { getUser: async () => ({ data: { user: { id: "buyer" } } }) },
    from(table) {
      if (table === "listings") {
        return {
          select: () => ({ eq: () => ({
            single: async () => ({ data: { ...listing, listing_images: [...rows.values()] } }),
          }) }),
          update(patch) {
            calls.push("update:listing");
            const filters = new Map();
            return {
              eq(column, value) { filters.set(column, value); return this; },
              select: () => ({
                maybeSingle: async () => {
                  if (concurrentEdit) {
                    Object.assign(listing, { title: "Vélo pliable léger", updated_at: "2026-01-01T11:00:00Z" });
                  }
                  if ([...filters].some(([key, value]) => listing[key] !== value)) {
                    return { data: null, error: null, status: 200 };
                  }
                  Object.assign(listing, patch);
                  return { data: { id: listing.id }, error: null, status: 200 };
                },
              }),
            };
          },
        };
      }
      assert.equal(table, "listing_images");
      return {
        async insert(inserted) {
          if (failPhotoInsert && inserted.every((row) => row.id !== oldPhoto.id)) {
            return { error: { code: "42501" }, status: 403 };
          }
          for (const row of inserted) {
            calls.push(row.id === oldPhoto.id ? "restore:old-photo" : "insert:new-photo");
            const id = row.id ?? randomUUID();
            rows.set(id, { ...row, id });
          }
          return { error: null, status: 201 };
        },
        delete: () => ({
          eq(key, value) {
            assert.equal(key, "listing_id");
            assert.equal(value, listing.id);
            return {
              in(column, ids) {
                return { select: async () => {
                  if (column === "id" && failPhotoDelete) {
                    return { error: { code: "42501" }, status: 403 };
                  }
                  const deleted = [...rows.values()].filter((row) => ids.includes(row[column]));
                  for (const row of deleted) {
                    calls.push(row.id === oldPhoto.id ? "delete:old-photo-row" : "delete:new-photo-row");
                    rows.delete(row.id);
                  }
                  return { data: deleted, error: null, status: 200 };
                } };
              },
            };
          },
        }),
      };
    },
    storage: {
      from: () => ({
        async upload(key, data, options) {
          calls.push("upload");
          uploads.push({ key, data, contentType: options.contentType });
          if (uploads.length === failUploadAt) return { error: true };
          objects.add(key);
          return { error: null };
        },
        async remove(paths) {
          for (const key of paths) {
            calls.push(key === oldPhoto.storage_path ? "remove:old-file" : "remove:new-file");
            objects.delete(key);
          }
          return { error: null };
        },
      }),
    },
  };
  const { updateListing } = load(action, {
    "@/utils/supabase/server": { createClient: async () => db },
    "next/navigation": { redirect: () => { throw redirect; } },
    "next/cache": {},
    "@/lib/listing-catalog": { getListingCatalog: async () => catalog },
    "@/lib/listing-policy": policy,
    "@/lib/image-processing.server": imageProcessing,
    [`@/${valuesPath}`]: values,
    "@/lib/favorite-notifications": { notifyFavoritersOfPriceChange: () => calls.push("notify") },
  });
  const form = new FormData();
  form.set("title", "Vélo de ville taille M");
  form.set("description", "Je cherche un vélo de ville avec garde-boue, pour mes trajets quotidiens.");
  form.set("category_id", "bikes");
  form.set("price", "140");
  form.append("images_to_delete", oldPhoto.storage_path);
  form.append("new_images", await png());

  return { edit: () => updateListing("fr", listing.id, form), form, listing, initial, rows, objects, calls, uploads };
}

test("failed upload cleans staged files without modifying the listing or notifying favorites", async () => {
  const { edit, form, listing, initial, rows, objects, calls } = await setup({ failUploadAt: 2 });
  form.append("new_images", await png());

  assert.equal((await edit()).error, "listingPhotoSaveError");
  assert.deepEqual(listing, initial);
  assert.deepEqual([...rows.values()], [oldPhoto]);
  assert.deepEqual([...objects], [oldPhoto.storage_path]);
  assert.deepEqual(calls, ["upload", "upload", "remove:new-file"]);
});

test("failed removal of old photo references rolls back new photos without updating the listing", async () => {
  const { edit, listing, initial, rows, objects, calls } = await setup({ failPhotoDelete: true });

  assert.equal((await edit()).error, "listingPhotoSaveError");
  assert.deepEqual(listing, initial);
  assert.deepEqual([...rows.values()], [oldPhoto]);
  assert.deepEqual([...objects], [oldPhoto.storage_path]);
  assert.ok(!calls.includes("update:listing") && !calls.includes("notify"));
});

test("rejected photo references clean the uploaded file and leave the old listing intact", async () => {
  const { edit, listing, initial, rows, objects, calls } = await setup({ failPhotoInsert: true });

  assert.equal((await edit()).error, "listingPhotoSaveError");
  assert.deepEqual(listing, initial);
  assert.deepEqual([...rows.values()], [oldPhoto]);
  assert.deepEqual([...objects], [oldPhoto.storage_path]);
  assert.deepEqual(calls, ["upload", "remove:new-file"]);
});

test("a conflicting listing update restores the original photo and preserves the concurrent edit", async () => {
  const { edit, listing, initial, rows, objects, calls } = await setup({ concurrentEdit: true });

  assert.equal((await edit()).error, "errorGeneric");
  assert.equal(listing.title, "Vélo pliable léger");
  assert.equal(listing.price, initial.price);
  assert.deepEqual([...rows.values()], [oldPhoto]);
  assert.deepEqual([...objects], [oldPhoto.storage_path]);
  assert.ok(!calls.includes("notify"));
});

test("successful replacement stores the processed PNG and only then notifies favorites", async () => {
  const { edit, form, listing, rows, objects, calls, uploads } = await setup();
  const original = Buffer.from(await form.get("new_images").arrayBuffer());
  assert.ok((await sharp(original).metadata()).icc, "fixture contains an ICC profile");

  await assert.rejects(edit, (error) => error === redirect);
  assert.equal(listing.title, form.get("title"));
  assert.equal(listing.price, 14000);
  assert.equal(rows.size, 1);
  assert.deepEqual([...objects], [...rows.values()].map((row) => row.storage_path));
  assert.match(uploads[0].key, /\.png$/);
  assert.equal(uploads[0].contentType, "image/png");
  assert.ok(Buffer.isBuffer(uploads[0].data));
  assert.equal((await sharp(uploads[0].data).metadata()).icc, undefined);
  assert.deepEqual(calls, ["upload", "insert:new-photo", "delete:old-photo-row", "update:listing", "remove:old-file", "notify"]);
});

test("an undecodable replacement leaves the existing listing and photo untouched, with no writes or notifications", async () => {
  const { edit, form, listing, initial, rows, objects, calls } = await setup();
  const original = Buffer.from(await form.get("new_images").arrayBuffer());
  form.append("new_images", new File([original.subarray(0, -20)], "truncated.png", { type: "image/png" }));

  assert.equal((await edit()).fieldErrors.images, "imageFormatError");
  assert.deepEqual(listing, initial);
  assert.deepEqual([...rows.values()], [oldPhoto]);
  assert.deepEqual([...objects], [oldPhoto.storage_path]);
  assert.deepEqual(calls, []);
});

test("the limit of five photos counts existing photos kept by the edit", async () => {
  const { edit, form, calls } = await setup();
  form.delete("images_to_delete");
  const photo = form.get("new_images");
  for (let i = 0; i < 4; i++) form.append("new_images", photo);

  assert.equal((await edit()).fieldErrors.images, "imageLimitError");
  assert.deepEqual(calls, []);
});
