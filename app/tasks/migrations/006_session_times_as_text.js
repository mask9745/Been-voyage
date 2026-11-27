// MIGRATION 6 - session times as text.
// Migration 5 stored session times as milliseconds since 1970. Those numbers are larger than 32 bits and the
// SQLite library used by the site could not store them reliably, so every login looked expired.
// Times are now ISO text (like every other date in the database). Sessions are temporary, so the table is
// simply rebuilt: everyone logs in once more.
export default {
  version: 6,
  name: "session_times_as_text",
  up(db) {
    db.exec(`
      DROP TABLE IF EXISTS tblSession;
      CREATE TABLE tblSession (
        sessionHash TEXT PRIMARY KEY,
        userID INTEGER NOT NULL,
        createdAt TEXT NOT NULL,
        lastSeen TEXT NOT NULL,
        expiresAt TEXT NOT NULL,
        FOREIGN KEY (userID) REFERENCES users(userID)
      );
      CREATE INDEX idxSessionUser ON tblSession(userID);
    `);
  },
};
