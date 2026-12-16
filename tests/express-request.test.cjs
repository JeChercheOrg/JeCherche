const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const { isValidElement } = require("react");
const ts = require("typescript");

const filename = path.join(__dirname, "../components/home/express-request.tsx");
const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
  fileName: filename,
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
});

const pendingKey = "vendsmoi:draft:express-request";
const publicationKey = "vendsmoi:draft:create-listing";

function storage(values = new Map()) {
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

function find(node, predicate) {
  if (Array.isArray(node)) {
    for (const child of node) {
      const match = find(child, predicate);
      if (match) return match;
    }
  } else if (isValidElement(node)) {
    return predicate(node) ? node : find(node.props.children, predicate);
  }
}

function tab(localStorage, images = []) {
  const window = Object.assign(new EventTarget(), { sessionStorage: storage(), localStorage });
  const visits = [];
  let state = [];
  let index = 0;
  const imports = {
    "react/jsx-runtime": require("react/jsx-runtime"),
    react: {
      useEffect(effect) { effect(); },
      useState(initial) {
        const key = index++;
        if (!(key in state)) state[key] = initial;
        return [state[key], (next) => {
          state[key] = typeof next === "function" ? next(state[key]) : next;
        }];
      },
      useSyncExternalStore(_subscribe, snapshot) { return snapshot(); },
    },
    "next/navigation": { useRouter: () => ({ push: (href) => visits.push(href) }) },
    "next-intl": { useTranslations: () => (key) => key },
    "next/link": "a",
    "@/components/ui/button": { Button: "button" },
    "@/components/ui/input": { Input: "input" },
    "@/lib/draft-storage": {
      loadDraftText: (key) => JSON.parse(localStorage.getItem(key)),
      saveDraftText: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
      clearDraftText: (key) => localStorage.removeItem(key),
      loadDraftImages: async () => images,
    },
  };
  const exports = {};
  vm.runInNewContext(outputText, { exports, window, Event, require: (name) => imports[name] });
  const render = (authenticated) => {
    index = 0;
    return exports.ExpressRequest({ authenticated, locale: "fr" });
  };
  const field = (authenticated, name) => find(render(authenticated), (node) => node.props.name === name).props;
  return {
    window, visits, field,
    remount: () => { state = []; },
    click(authenticated, label) {
      const button = find(render(authenticated), (node) => node.type === "button" && node.props.children === label);
      button?.props.onClick();
      return !!button;
    },
    edit(authenticated, name, value) { field(authenticated, name).onChange({ target: { value } }); },
    submit(authenticated) { return render(authenticated).props.onSubmit({ preventDefault() {} }); },
  };
}

test("guest draft is tab-local and resumes only on request after authentication", async () => {
  const shared = storage();
  const original = tab(shared);
  original.edit(false, "title", "Vélo pliant");
  original.edit(false, "price", "120.50");
  await original.submit(false);
  assert.deepEqual(original.visits, ["/fr/signup"]);
  assert.equal(shared.getItem(pendingKey), null);
  assert.equal(shared.getItem(publicationKey), null);

  const other = tab(shared);
  assert.equal(other.field(true, "title").value, "");
  assert.equal(other.click(true, "resumeDraft"), false);
  original.remount();
  assert.equal(original.field(false, "title").value, "");
  assert.equal(original.click(false, "resumeDraft"), false);
  assert.equal(original.field(true, "title").value, "");
  assert.equal(original.field(true, "price").value, "");
  assert.equal(original.click(true, "resumeDraft"), true);
  assert.equal(original.field(true, "title").value, "Vélo pliant");
  assert.equal(original.field(true, "price").value, "120.50");
  await original.submit(true);
  assert.equal(original.visits.at(-1), "/fr/listings/create");
  assert.equal(JSON.parse(shared.getItem(publicationKey)).title, "Vélo pliant");
  assert.equal(original.window.sessionStorage.getItem(pendingKey), null);
});

test("removes the legacy shared guest draft without restoring it or overwriting an authenticated draft", async () => {
  const shared = storage();
  const saved = JSON.stringify({ title: "Demande existante", description: "À conserver" });
  shared.setItem(pendingKey, JSON.stringify({ title: "Saisie d’un autre visiteur", price: "99" }));
  shared.setItem(publicationKey, saved);
  const original = tab(shared);
  assert.equal(original.field(true, "title").value, "");
  assert.equal(original.click(true, "resumeDraft"), false);
  assert.equal(shared.getItem(pendingKey), null);

  original.edit(true, "title", "Autre demande");
  await original.submit(true);
  assert.equal(shared.getItem(publicationKey), saved);
  assert.deepEqual(original.visits, []);
  original.remount();
  assert.equal(original.click(true, "discardDraft"), true);
  assert.equal(original.click(true, "resumeDraft"), false);
  assert.equal(shared.getItem(publicationKey), saved);
});
