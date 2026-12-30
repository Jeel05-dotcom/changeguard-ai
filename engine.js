// The two versions under test (same code as the demo)
function original(price, discount = 0) {
  if (discount < 0) throw new Error("Negative discount");
  const tax = Math.round(price * 0.18 * 100) / 100;
  return { tax, total: Math.round((price + tax) * 100) / 100 };
}
function modified(price, discount = 10) {
  const off = price * discount / 100;
  const net = price - off;
  const tax = Math.floor(net * 0.18 * 100) / 100;
  return { discount: off, tax, total: Math.round((net + tax) * 100) / 100 };
}
const run = f => { try { return f(); } catch (e) { return { error: e.message }; } };

// Rule-based oracle: old logic applied to the discounted price
function verify(price, discount) {
  const before = run(() => original(price, discount));
  const after = run(() => modified(price, discount));
  const expected = discount < 0 ? { error: "Negative discount" }
    : discount > 100 ? null
    : run(() => original(price - price * discount / 100));
  const changes = [];
  if (expected?.error && !after.error) changes.push("Negative discount validation was removed");
  else if (expected) for (const k of ["tax", "total"])
    if (expected[k] !== after[k]) changes.push(`${k}: expected ${expected[k]}, got ${after[k]}`);
  const verdict = !expected ? "UNCERTAIN" : changes.length ? "UNREQUESTED" : "PASS";
  return { price, discount, before, after, expected, changes, verdict };
}
module.exports = { verify, original, modified };
