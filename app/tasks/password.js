// MIDDLE LAYER - password hashing with PBKDF2-SHA256, a random 16-byte salt and 100,000 rounds.
// Stored format is "salt:hash" in hex. Plain passwords are never stored or logged.
const iterations = 100000;

function toHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex) {
  return new Uint8Array(hex.match(/../g).map((h) => parseInt(h, 16)));
}

// Turns a password + salt into 32 bytes using PBKDF2.
export async function derivePassword(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    256,
  );
  return new Uint8Array(bits);
}

// Creates a new salted hash to store.
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derivePassword(password, salt);
  return toHex(salt) + ":" + toHex(hash);
}

// Checks a typed password against a stored "salt:hash".
export async function verifyPassword(password, stored) {
  const [saltHex, hashHex] = stored.split(":");
  const hash = await derivePassword(password, fromHex(saltHex));
  return toHex(hash) === hashHex;
}
