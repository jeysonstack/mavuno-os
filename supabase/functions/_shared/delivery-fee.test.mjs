import test from "node:test";
import assert from "node:assert/strict";
import { calculateDeliveryFee } from "./delivery-fee.js";

test("delivery within the free radius is free", () => {
  assert.equal(calculateDeliveryFee(0), 0);
  assert.equal(calculateDeliveryFee(6), 0);
});
test("delivery beyond 6 road kilometres costs KSh 30 per additional kilometre", () => {
  assert.equal(calculateDeliveryFee(7), 30);
  assert.equal(calculateDeliveryFee(8.5), 75);
});
test("invalid route distances are rejected", () => {
  assert.throws(() => calculateDeliveryFee(-1), TypeError);
  assert.throws(() => calculateDeliveryFee(Number.NaN), TypeError);
});
