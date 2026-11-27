// DATA LAYER - opens the SQLite database once and shares it with every model.
// Foreign keys are switched on so the database itself rejects bad links between tables.
import { Database } from "@db/sqlite";

// BV_DB lets the automated tests use a throw-away in-memory database; normally it is the real file.
export const db = new Database(Deno.env.get("BV_DB") || "beanVoyageDB.db");

db.exec("PRAGMA foreign_keys = ON;");
