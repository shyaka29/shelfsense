const test = require("node:test");
const assert = require("node:assert/strict");
const { isItem, validDate, status, dayDistance } = require("../core.js");

test("validates calendar dates without accepting normalized impossible days", () => {
  assert.equal(validDate("2024-02-29"), true);
  assert.equal(validDate("2025-02-29"), false);
  assert.equal(validDate("2025-02-31"), false);
  assert.equal(validDate(""), true);
});
test("accepts valid inventory and rejects invalid quantities and dates", () => {
  const item = { id: "x", name: "Rice", quantity: 1, unit: "bag", category: "Food", expires: "" };
  assert.equal(isItem(item), true);
  assert.equal(isItem({ ...item, quantity: Infinity }), false);
  assert.equal(isItem({ ...item, expires: "2025-02-31" }), false);
});
test("classifies expiry relative to local calendar day", () => {
  const now = new Date(2025, 0, 10, 12);
  assert.equal(dayDistance("2025-01-10", now), 0);
  assert.equal(status({ expires: "2025-01-09" }, now), "expired");
  assert.equal(status({ expires: "2025-01-15" }, now), "soon");
  assert.equal(status({ expires: "2025-01-16" }, now), "fresh");
});
