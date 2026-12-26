export function createMavunoOrderReference(date = new Date(), uuid = crypto.randomUUID()) {
  const datePart = date.toISOString().slice(0, 10).replaceAll("-", "");
  const randomPart = String(uuid).replaceAll("-", "").slice(0, 16).toUpperCase();
  if (!/^[A-F0-9]{16}$/.test(randomPart)) throw new TypeError("A valid UUID is required.");
  return "MH-" + datePart + "-" + randomPart;
}

export function isValidMavunoOrderReference(value) {
  return typeof value === "string" && /^MH-\\d{8}-[A-F0-9]{16}$/.test(value);
}

export function normalizeKenyanPhone(value) {
  let digits = String(value ?? "").replace(/\\D/g, "");
  if (digits.startsWith("0")) digits = "254" + digits.slice(1);
  else if ((digits.startsWith("7") || digits.startsWith("1")) && digits.length === 9) digits = "254" + digits;
  return digits;
}
