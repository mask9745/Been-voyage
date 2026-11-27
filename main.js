import server from "./app/server.js";
import { db } from "./app/db.js";
import { runMigrations } from "./app/tasks/migration-runner.js";

// Bring an existing database up to date before serving (keeps all data).
runMigrations(db);

Deno.serve(server);
