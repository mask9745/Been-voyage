import { execute, queryOne } from "../db.js";

export async function findUserByUsername(username) {
  return await queryOne("SELECT * FROM users WHERE username = ?", [username]);
}

export async function findUserById(id) {
  return await queryOne("SELECT * FROM users WHERE userID = ?", [id]);
}

export async function findUserByCustomerId(customerID) {
  return await queryOne("SELECT * FROM users WHERE customerID = ?", [customerID]);
}

export async function updatePassword(id, passwordHash) {
  await execute("UPDATE users SET passwordHash = ? WHERE userID = ?", [passwordHash, id]);
}
