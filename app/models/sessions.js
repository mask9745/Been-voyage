// DATA LAYER - CLASS: SessionRepository. Every SQL statement for login sessions lives here.
// The cookie value itself is never stored, only its hash (see tasks/sessions.js).
import { db } from "../db.js";

// Times come in and go out as milliseconds (what Date.now() gives) but are stored as ISO text,
// because SQLite libraries differ in how they store numbers larger than 32 bits.
const toText = (ms) => new Date(ms).toISOString();
const toMs = (text) => Date.parse(text);

export class SessionRepository {
  add(hash, userID, now, expiresAt) {
    db.prepare("INSERT INTO tblSession (sessionHash, userID, createdAt, lastSeen, expiresAt) VALUES (?, ?, ?, ?, ?)")
      .run(hash, userID, toText(now), toText(now), toText(expiresAt));
  }

  find(hash) {
    const row = db.prepare("SELECT userID, lastSeen, expiresAt FROM tblSession WHERE sessionHash = ?").get(hash);
    return row ? { userID: row.userID, lastSeen: toMs(row.lastSeen), expiresAt: toMs(row.expiresAt) } : undefined;
  }

  touch(hash, now, expiresAt) {
    db.prepare("UPDATE tblSession SET lastSeen = ?, expiresAt = ? WHERE sessionHash = ?").run(toText(now), toText(expiresAt), hash);
  }

  remove(hash) {
    db.prepare("DELETE FROM tblSession WHERE sessionHash = ?").run(hash);
  }

  removeForUser(userID, exceptHash = "") {
    db.prepare("DELETE FROM tblSession WHERE userID = ? AND sessionHash <> ?").run(userID, exceptHash);
  }

  removeForCustomer(customerID) {
    db.prepare("DELETE FROM tblSession WHERE userID IN (SELECT userID FROM users WHERE customerID = ?)").run(customerID);
  }

  removeExpired(now) {
    db.prepare("DELETE FROM tblSession WHERE expiresAt < ?").run(toText(now));
  }

  count() {
    return db.prepare("SELECT COUNT(*) AS n FROM tblSession").get().n;
  }
}
