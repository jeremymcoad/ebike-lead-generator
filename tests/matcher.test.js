// Run with: node --test tests/
const test = require("node:test");
const assert = require("node:assert");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../js/bikes.js"), "utf8"), ctx);
const BIKES = ctx.window.BIKES;
const { rankBikes, QUESTIONS } = require("../js/matcher.js");

const top = (answers) => rankBikes(BIKES, answers)[0].bike;

test("questionnaire stays at 10 questions or fewer", () => {
  assert.ok(QUESTIONS.length <= 10);
});

test("every bike has the fields the UI needs", () => {
  const ids = new Set();
  for (const b of BIKES) {
    for (const k of ["id", "brand", "model", "price", "topSpeed", "range", "motor", "battery", "weight", "tires", "uses", "terrain", "frames", "style"]) {
      assert.ok(b[k] !== undefined, `${b.id} missing ${k}`);
    }
    assert.ok(!ids.has(b.id), `duplicate id ${b.id}`);
    ids.add(b.id);
  }
});

test("cargo family rider gets a cargo bike", () => {
  const b = top({ height: 64, use: "cargo", terrain: "paved", distance: 25, speed: "throttle", frame: "any", musts: [], budget: 2000 });
  assert.ok(b.cargo, b.model);
});

test("tight budget stays in budget", () => {
  const b = top({ height: 64, use: "leisure", terrain: "paved", distance: 15, speed: "relaxed", frame: "step-through", musts: [], budget: 1000 });
  assert.ok(b.price <= 1000, `${b.model} $${b.price}`);
});

test("commuter who needs folding gets a folding bike", () => {
  const b = top({ height: 69, use: "commute", terrain: "paved", distance: 25, speed: "fast", frame: "any", musts: ["folding"], budget: 2000 });
  assert.ok(b.folding, b.model);
});

test("trail rider with a big budget gets a trail bike", () => {
  const b = top({ height: 74, use: "trail", terrain: "trail", distance: 25, speed: "relaxed", frame: "step-over", musts: [], budget: 99999 });
  assert.ok(b.uses.includes("trail"), b.model);
});

test("stability seeker gets a trike; others don't", () => {
  const base = { height: 59, use: "leisure", terrain: "paved", distance: 15, speed: "throttle", frame: "step-through", budget: 2000 };
  assert.equal(top({ ...base, musts: ["trike"] }).style, "trike");
  assert.notEqual(top({ ...base, musts: [] }).style, "trike");
});

test("moto-style fan gets a moto bike", () => {
  const b = top({ height: 69, use: "leisure", terrain: "paved", distance: 25, speed: "fast", frame: "step-over", musts: ["moto"], budget: 99999 });
  assert.equal(b.style, "moto");
});

test("every bike in the catalog is someone's top match", () => {
  const winners = new Set();
  const opts = QUESTIONS.map((q) => (q.multi ? [[], ...q.options.map((o) => [o.value])] : q.options.map((o) => o.value)));
  const walk = (i, a) => {
    if (i === QUESTIONS.length) { winners.add(top(a).id); return; }
    for (const v of opts[i]) walk(i + 1, { ...a, [QUESTIONS[i].id]: v });
  };
  walk(0, {});
  const never = BIKES.filter((b) => !winners.has(b.id)).map((b) => b.id);
  assert.equal(never.length, 0,`never ranked first: ${never.join(", ")}`);
});
