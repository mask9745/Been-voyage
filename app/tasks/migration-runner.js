// MIDDLE LAYER - safe database upgrades.
// Unlike db-create.js (which drops tables and rebuilds demo data), this only applies the
// migrations that have not run yet, and keeps every existing customer, bean and order.
import { migrations as allMigrations } from "./migrations/index.js";

// Runs every outstanding migration, each inside its own transaction.
// Returns the names of the migrations that were applied this time.
export function runMigrations(db, migrations = allMigrations) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    appliedAt TEXT NOT NULL DEFAULT (datetime('now'))
  )`);

  const done = new Set(db.prepare("SELECT version FROM schema_migrations").all().map((r) => r.version));
  const applied = [];

  for (const m of [...migrations].sort((a, b) => a.version - b.version)) {
    if (done.has(m.version)) continue;
    db.exec("BEGIN");
    try {
      m.up(db);
      db.prepare("INSERT INTO schema_migrations (version, name) VALUES (?, ?)").run(m.version, m.name);
      db.exec("COMMIT");
      applied.push(`${m.version}_${m.name}`);
    } catch (error) {
      db.exec("ROLLBACK");
      throw new Error(`Migration ${m.version} (${m.name}) failed and was rolled back: ${error.message}`);
    }
  }
  return applied;
}
