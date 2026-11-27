// MIGRATION 5 - persistent login sessions.
// A session used to live in server memory and vanished on restart. It is now a row in tblSession.
// Only a SHA-256 hash of the cookie value is stored, so a copy of the database cannot be used to log in.
// Times are milliseconds since 1970 (what Date.now() gives).
export default {
  version: 5,
  name: "sessions",
  up(db) {
    db.exec(`
      CREATE TABLE tblSession (
        sessionHash TEXT PRIMARY KEY,
        userID INTEGER NOT NULL,
        createdAt INTEGER NOT NULL,
        lastSeen INTEGER NOT NULL,
        expiresAt INTEGER NOT NULL,
        FOREIGN KEY (userID) REFERENCES users(userID)
      );
      CREATE INDEX idxSessionUser ON tblSession(userID);
    `);
  },
};
