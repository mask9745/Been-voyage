// Builds the Bean Voyage database in Oracle:
//   1. sql/BeanVoyage_Oracle_create.sql  (tables + test data)
//   2. sql/customer_procedures.sql       (customer stored procedures)
//   3. website logins, with hashed passwords
// Run with: deno task db:create
import { pool, execute } from "../db.js";
import { hashPassword } from "./password.js";

// Splits a SQL Developer script into single statements.
// PL/SQL blocks (BEGIN ... / CREATE PROCEDURE ...) end with a "/" line;
// everything else ends with ";". SQL*Plus-only commands are skipped.
function splitScript(text) {
  const statements = [];
  let lines = [];
  let plsql = false;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trimEnd();
    const trimmed = line.trim();
    if (!lines.length) {
      if (!trimmed || trimmed.startsWith("--")) continue;
      if (/^(VARIABLE|VAR|EXEC|EXECUTE|PRINT|SET|PROMPT)\b/i.test(trimmed)) continue;
      plsql = /^(BEGIN|DECLARE|CREATE\s+(OR\s+REPLACE\s+)?(PROCEDURE|FUNCTION|TRIGGER|PACKAGE))\b/i.test(trimmed);
    }
    if (plsql) {
      if (trimmed === "/") {
        statements.push(lines.join("\n"));
        lines = [];
      } else {
        lines.push(line);
      }
      continue;
    }
    if (trimmed.startsWith("--")) continue;
    lines.push(line);
    if (trimmed.endsWith(";")) {
      statements.push(lines.join("\n").replace(/;\s*$/, ""));
      lines = [];
    }
  }
  return statements;
}

async function runScript(path) {
  const statements = splitScript(await Deno.readTextFile(path));
  for (const sql of statements) {
    const result = await execute(sql, {}); // {} = no "?" placeholders in scripts
    if (result.warning) {
      throw new Error(`${path}: ${result.warning.message}\n${sql.split("\n")[0]}`);
    }
  }
  console.log(`Ran ${path} (${statements.length} statements)`);
}

try {
  await runScript("sql/BeanVoyage_Oracle_create.sql");
  await runScript("sql/customer_procedures.sql");

  // ---- Website logins: every test customer logs in with their email ----
  const customerHash = await hashPassword("Customer@123");
  await execute(`
    INSERT INTO users (username, passwordHash, role, customerID)
    SELECT email, :hash, 'customer', customerID FROM tblCustomer
  `, { hash: customerHash });

  // ---- Staff logins: two separate accounts, two separate passwords ----
  // Change these after your first login.
  await execute("INSERT INTO users (username, passwordHash, role) VALUES (?, ?, 'admin')",
    ["dipsagar", await hashPassword("Dipsagar@123")]);
  await execute("INSERT INTO users (username, passwordHash, role) VALUES (?, ?, 'stock')",
    ["aswin", await hashPassword("Aswin@123")]);

  console.log("Database created.");
  console.log("Customer management: dipsagar / Dipsagar@123");
  console.log("Stock management:    aswin / Aswin@123");
  console.log("Demo customers (log in with email): emma.larsen@example.com etc. / Customer@123");
} finally {
  await pool.close(0);
}
