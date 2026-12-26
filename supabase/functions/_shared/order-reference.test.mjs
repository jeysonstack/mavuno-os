import test from "node:test";
import assert from "node:assert/strict";
import { createMavunoOrderReference, isValidMavunoOrderReference, normalizeKenyanPhone } from "./order-reference.js";

test("creates a strong, date-stamped order reference", () => {
  const ref = createMavunoOrderReference(new Date("2026-12-26T12:00:00Z"), "12345678-1234-1234-1234-123456789abc");
  assert.equal(ref, "MH-20261226-1234567812341234");
  assert.equal(isValidMavunoOrderReference(ref), true);
});
test("rejects legacy short or malformed references", () => {
  assert.equal(isValidMavunoOrderReference("MH-20261226-ABC123"), false);
  assert.equal(isValidMavunoOrderReference("MH-20261226-1234567812341234"), true);
  assert.equal(isValidMavunoOrderReference("../invalid"), false);
});
test("normalizes common Kenyan phone formats consistently", () => {
  assert.equal(normalizeKenyanPhone("0712 345 678"), "254712345678");
  assert.equal(normalizeKenyanPhone("+254 712 345 678"), "254712345678");
  assert.equal(normalizeKenyanPhone("712345678"), "254712345678");
});
