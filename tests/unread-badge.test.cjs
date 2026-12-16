const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const { runInNewContext } = require("node:vm");
const ts = require("typescript");

const source = readFileSync(join(__dirname, "../components/unread-badge.tsx"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function eventTarget() {
  const listeners = new Map();
  return {
    listeners,
    addEventListener: (event, handler) => listeners.set(event, handler),
    removeEventListener(event, handler) {
      assert.equal(listeners.get(event), handler);
      listeners.delete(event);
    },
    async emit(event) { await listeners.get(event)?.(); },
  };
}

test("the unread badge refreshes on visibility and read events without polling", async () => {
  const window = eventTarget();
  const document = { ...eventTarget(), visibilityState: "visible" };
  const cleanups = [];
  const counts = [];
  let timers = 0;
  const modules = {
    "react/jsx-runtime": require("react/jsx-runtime"),
    react: {
      useState: initial => [initial, count => counts.push(count)],
      useEffect: effect => cleanups.push(effect()),
      useCallback: callback => callback,
    },
    "@/app/actions/messages": { getUnreadCount: async () => 3 },
  };
  const exports = {};
  runInNewContext(compiled, {
    exports, window, document, require: name => modules[name],
    setInterval: () => { timers++; },
  });
  exports.UnreadBadge({ initialCount: 0 });
  assert.equal(timers, 0);
  assert.deepEqual(counts, []);

  document.visibilityState = "hidden";
  await document.emit("visibilitychange");
  assert.deepEqual(counts, []);
  document.visibilityState = "visible";
  await document.emit("visibilitychange");
  await window.emit("conversation-read");
  assert.deepEqual(counts, [3, 3]);

  for (const cleanup of cleanups) cleanup();
  assert.equal(document.listeners.size + window.listeners.size, 0);
});
