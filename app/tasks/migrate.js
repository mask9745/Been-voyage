// Run with: deno task db:migrate
// Upgrades an existing database without deleting anything. Safe to run as often as you like.
import { db } from "../db.js";
import { runMigrations } from "./migration-runner.js";

const applied = runMigrations(db);
console.log(applied.length ? `Applied: ${applied.join(", ")}` : "Database is already up to date.");
