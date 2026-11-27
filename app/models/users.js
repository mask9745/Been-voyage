// DATA LAYER - the `users` table (logins). Passwords are stored only as salted hashes.
import { db } from "../db.js";

// Finds a login by username (customers use their email).
export function findUserByUsername(username) {
  return db.prepare("SELECT * FROM users WHERE username = ?").get(username);
}

// Finds a login by its userID (used to restore a session).
export function findUserById(id) {
  return db.prepare("SELECT * FROM users WHERE userID = ?").get(id);
}

// Finds the login that belongs to a customer record.
export function findUserByCustomerId(customerID) {
  return db.prepare("SELECT * FROM users WHERE customerID = ?").get(customerID);
}

// Replaces a stored password hash (always pass a hash, never plain text).
export function updatePassword(id, passwordHash) {
  db.prepare("UPDATE users SET passwordHash = ? WHERE userID = ?").run(passwordHash, id);
}
