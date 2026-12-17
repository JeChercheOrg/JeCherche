const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const sharp = require("sharp");
const ts = require("typescript");

const listingId = "9e94d0a6-bc7b-4b79-8fdb-5f6b07f49837";
const responseId = "7784b2f6-8ee8-41af-8674-9a6a87b0fba1";
const conversationId = "8352f8d8-6fa3-456d-a3c1-bc891c2d5196";
const now = Date.parse("2026-12-16T13:00:00Z");
const cutoff = Date.parse("2025-12-16T13:00:00Z");

function compile(file) {
  return ts.transpileModule(readFileSync(join(__dirname, "..", file), "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
    fileName: file,
  }).outputText;
}

const compiledValidation = compile("lib/action-validation.ts");
const compiledImageProcessing = compile("lib/image-processing.server.ts");
const compiledListingPolicy = compile("lib/listing-policy.ts");
const compiledMessages = compile("app/actions/messages.ts");
const compiledResponses = compile("app/actions/responses.ts");
const compiledListingActions = compile("components/listing-actions.tsx");

function load(compiled, modules = {}) {
  const exports = {};
  vm.runInNewContext(compiled, {
    exports,
    require(name) {
      assert.ok(Object.hasOwn(modules, name), `No test double for ${name}`);
      return modules[name];
    },
    Date: class extends Date { static now() { return now; } },
    FormData,
    console,
  });
  return exports;
}

function fixture({ user = { id: "buyer" }, conversation = null, response = null, listing = {} } = {}) {
  const writes = [];
  const supabase = {
    auth: { getUser: async () => ({ data: { user } }) },
    rpc: async () => ({ data: null }),
    storage: {
      from(bucket) {
        return {
          async upload(path, data, { contentType }) {
            writes.push({ kind: "upload", bucket, path, data, contentType });
            return { error: null };
          },
        };
      },
    },
    from(table) {
      let mutation;
      const current = {
        conversations: conversation,
        responses: response,
        listings: {
          user_id: "buyer",
          status: "active",
          price: 2500,
          created_at: new Date(cutoff + 1).toISOString(),
          ...listing,
        },
      }[table];
      const row = () => ({ data: mutation?.result ?? current ?? null });
      const query = {
        select: () => query,
        eq: () => query,
        single: async () => row(),
        maybeSingle: async () => row(),
        then: (resolve) => Promise.resolve(row()).then(resolve),
        insert(payload) {
          writes.push({ table, payload, kind: "insert" });
          mutation = { result: { id: "message", ...payload } };
          return query;
        },
        update(payload) {
          writes.push({ table, payload, kind: "update" });
          return query;
        },
        upsert(payload) {
          writes.push({ table, payload, kind: "upsert" });
          return query;
        },
      };
      return query;
    },
  };
  const deps = {
    "@/utils/supabase/server": { createClient: async () => supabase },
    "@/lib/action-validation": load(compiledValidation),
    "@/lib/image-processing.server": load(compiledImageProcessing, {
      "server-only": {},
      "node:buffer": require("node:buffer"),
      sharp,
    }),
    "@/lib/listing-policy": load(compiledListingPolicy),
    "@/i18n/routing": { routing: { locales: ["fr", "en"] } },
    "next-intl": { hasLocale: (locales, locale) => locales.includes(locale) },
    "next/cache": { revalidatePath: () => writes.push({ kind: "revalidate" }) },
    "@/lib/email": {},
    "@/lib/email-templates": {},
    "@/lib/favorite-notifications": {},
    "@/lib/constants": {},
    "@/app/actions/messages": {
      getOrCreateConversation: async (locale, id) => {
        writes.push({ kind: "conversation", locale, id });
        return { conversationId };
      },
    },
  };
  return {
    messages: load(compiledMessages, deps),
    responses: load(compiledResponses, deps),
    writes,
  };
}

test("non-participants cannot send messages or mark the conversation as read", async () => {
  const { messages, writes } = fixture({
    user: { id: "outsider" },
    conversation: { buyer_id: "buyer", seller_id: "seller" },
  });
  assert.equal((await messages.sendMessage(conversationId, "Bonjour")).error, "errorGeneric");
  await messages.markConversationRead(conversationId);
  assert.equal(writes.length, 0);
});

test("participants send trimmed messages; malformed content is rejected before insert", async () => {
  const { messages, writes } = fixture({
    conversation: { buyer_id: "buyer", seller_id: "seller" },
  });
  assert.equal((await messages.sendMessage(conversationId, {})).error, "errorGeneric");
  assert.equal((await messages.sendMessage(conversationId, "a".repeat(2001))).error, "errorTooLong");
  assert.equal((await messages.sendMessage("not-an-id", "Bonjour")).error, "errorGeneric");
  assert.equal(writes.length, 0);
  const result = await messages.sendMessage(conversationId, " Bonjour ");
  assert.equal(result.message.content, "Bonjour");
  assert.equal(writes.length, 1);
  assert.equal(writes[0].payload.sender_id, "buyer");
});

test("offer participants can create a conversation tied to the offer, but outsiders cannot", async () => {
  const response = {
    id: responseId,
    listing_id: listingId,
    user_id: "seller",
    listings: { user_id: "buyer" },
  };
  const { messages, writes } = fixture({ user: { id: "seller" }, response });
  assert.equal((await messages.getOrCreateConversation("fr", responseId)).conversationId, "message");
  assert.deepEqual({ ...writes.find(({ table }) => table === "conversations").payload }, {
    listing_id: listingId,
    response_id: responseId,
    buyer_id: "buyer",
    seller_id: "seller",
  });

  const outsider = fixture({ user: { id: "outsider" }, response });
  assert.equal((await outsider.messages.getOrCreateConversation("fr", responseId)).error, "errorGeneric");
  assert.deepEqual(outsider.writes, []);
});

test("accepting or rejecting an unmatched offer does not close the listing or send notifications", async () => {
  const { responses, writes } = fixture();
  for (const action of [responses.acceptResponse, responses.rejectResponse]) {
    assert.equal((await action("fr", listingId, responseId)).error, "errorGeneric");
  }
  assert.deepEqual(writes.map(({ table, kind }) => [table, kind]), [
    ["responses", "update"],
    ["responses", "update"],
  ]);
});

test("offers reject invalid prices and images whose declared MIME does not match their contents", async () => {
  const { responses, writes } = fixture({ user: { id: "seller" } });
  const form = offerForm();
  form.set("price", "42 euros");
  const png = await offerImage(16).png().toBuffer();
  form.set("images", new Blob([png], { type: "image/jpeg" }), "photo.jpg");
  const { fieldErrors } = await responses.createResponse("fr", listingId, form);
  assert.equal(fieldErrors.price, "pricePositive");
  assert.equal(fieldErrors.images, "imageFormatError");
  assert.equal(writes.length, 0);
});

function offerImage(width) {
  return sharp({ create: { width, height: 24, channels: 3, background: "#123456" } });
}

test("all offer photos are decoded before any database or storage write", async () => {
  const { responses, writes } = fixture({ user: { id: "seller" } });
  const png = await offerImage(16).png().toBuffer();
  const form = offerForm();
  form.append("images", new Blob([png], { type: "image/png" }), "valid.png");
  form.append("images", new Blob([png.subarray(0, -12)], { type: "image/png" }), "truncated.png");

  const result = await responses.createResponse("fr", listingId, form);
  assert.equal(result.fieldErrors.images, "imageFormatError");
  assert.deepEqual(writes, []);
});

test("offer creation uploads normalized image bytes, content type and path", async () => {
  const { responses, writes } = fixture({ user: { id: "seller" } });
  const source = await offerImage(2000).withExif({ IFD0: { Artist: "test" } }).jpeg().toBuffer();
  assert.ok((await sharp(source).metadata()).exif);
  const form = offerForm();
  form.append("images", new Blob([source], { type: "image/jpeg" }), "wrong-extension.png");

  assert.equal((await responses.createResponse("fr", listingId, form)).error, undefined);
  const upload = writes.find(({ kind }) => kind === "upload");
  assert.equal(upload.bucket, "response-images");
  assert.match(upload.path, /^seller\/message\/0_\d+\.jpg$/);
  assert.equal(upload.contentType, "image/jpeg");
  const normalized = await sharp(upload.data).metadata();
  assert.equal(normalized.format, "jpeg");
  assert.ok(normalized.width < 2000);
  assert.equal(normalized.exif, undefined);
  const imageRow = writes.find(({ table }) => table === "response_images");
  assert.equal(imageRow.payload.storage_path, upload.path);
  assert.deepEqual(writes.find(({ kind }) => kind === "conversation"), {
    kind: "conversation", locale: "fr", id: "message",
  });
});

function offerForm() {
  const form = new FormData();
  form.set("message", "Une offre");
  form.set("price", "42");
  return form;
}

test("both offer actions reject a listing at the 365-day cutoff or with non-active status", async () => {
  for (const listing of [{ created_at: new Date(cutoff).toISOString() }, { status: "expired" }]) {
    const { responses, writes } = fixture({ user: { id: "seller" }, listing });
    assert.equal((await responses.createResponse("fr", listingId, offerForm())).error, "errorListingClosed");
    assert.equal((await responses.acceptListing("fr", listingId)).error, "errorListingClosed");
    assert.equal(writes.length, 0);
  }
});

test("a zero budget blocks direct acceptance but still permits a priced offer", async () => {
  const { responses, writes } = fixture({ user: { id: "seller" }, listing: { price: 0 } });
  assert.equal((await responses.acceptListing("fr", listingId)).error, "errorNoFixedBudget");
  assert.equal(writes.length, 0);
  assert.equal((await responses.createResponse("fr", listingId, offerForm())).error, undefined);
  assert.equal(writes.find(({ table }) => table === "responses").payload.price, 4200);
});

test("a direct acceptance just before expiry uses the listing's positive budget", async () => {
  const { responses, writes } = fixture({ user: { id: "seller" } });
  assert.equal((await responses.acceptListing("fr", listingId)).error, undefined);
  assert.equal(writes.find(({ table }) => table === "responses").payload.price, 2500);
  assert.deepEqual(writes.find(({ kind }) => kind === "conversation"), {
    kind: "conversation", locale: "fr", id: "message",
  });
});

test("only fixed-budget listings display the direct acceptance button", () => {
  const { ListingActions } = load(compiledListingActions, {
    "react/jsx-runtime": require("react/jsx-runtime"),
    react: React,
    "next/navigation": { useRouter: () => ({}) },
    "next-intl": { useTranslations: () => (key) => key },
    "@/app/actions/responses": {},
    "@/components/ui/button": { Button: ({ children }) => React.createElement("button", null, children) },
    "@/components/toast": { useToast: () => ({}) },
  });
  const render = (canAcceptPrice) =>
    renderToStaticMarkup(React.createElement(ListingActions, { locale: "fr", listingId, canAcceptPrice }));
  assert.match(render(false), /<button>makeOfferButton<\/button>/);
  assert.doesNotMatch(render(false), /<button>sellNow<\/button>/);
  assert.match(render(true), /<button>sellNow<\/button>/);
});
