const PIN_PATTERN = /^\d{4}$/;

// VALIDATE PIN FORMAT

export function isValidTransactionPin(pin) {
  return typeof pin === "string" && PIN_PATTERN.test(pin);
}

// HASH TRANSACTION PIN

export async function hashTransactionPin(pin) {
  if (!isValidTransactionPin(pin)) {
    throw new Error("Transaction PIN must contain exactly 4 digits");
  }

  const encodedPin = new TextEncoder().encode(pin);

  const hash = await crypto.subtle.digest(
    "SHA-256",
    encodedPin,
  );

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// VERIFY TRANSACTION PIN

export async function verifyTransactionPin(pin, storedHash) {
  if (!isValidTransactionPin(pin) || !storedHash) {
    return false;
  }

  const hashedPin = await hashTransactionPin(pin);

  return hashedPin === storedHash;
}