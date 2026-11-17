// Oracle connection for Bean Voyage.
// Connection details come from config.properties (db.url, db.user, db.password).
import oracledb from "oracledb";

export { oracledb };

// ---------- Settings ----------
function readConfig(path) {
  const settings = {};
  for (const line of Deno.readTextFileSync(path).split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const i = trimmed.indexOf("=");
    if (i > 0) settings[trimmed.slice(0, i).trim()] = trimmed.slice(i + 1).trim();
  }
  return settings;
}

// Each laptop can keep its own config.properties (not shared on GitHub).
// Without one, the shared defaults in config.example.properties are used.
function configPath() {
  try {
    Deno.statSync("config.properties");
    return "config.properties";
  } catch {
    return "config.example.properties";
  }
}

export const config = readConfig(configPath());

// Accepts the JDBC form (jdbc:oracle:thin:@//localhost:1521/XEPDB1)
// or a plain Easy Connect string (localhost:1521/XEPDB1).
const connectString = (config["db.url"] || "localhost:1521/XEPDB1")
  .replace(/^jdbc:oracle:thin:@/i, "")
  .replace(/^\/\//, "");

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

export const pool = await oracledb.createPool({
  user: config["db.user"],
  password: config["db.password"],
  connectString,
  poolMin: 0,
  poolMax: 5,
});

// ---------- Results ----------
// Oracle returns column names in UPPER CASE. The rest of the site uses
// camelCase (beanName, regionID, ...), so names are mapped back here.
const columnNames = [
  "regionID", "regionName", "shippingFee",
  "beanID", "beanName", "originCountry", "pricePer250g", "stockQuantity", "harvestDate", "isOrganic",
  "beanRegionID", "customerID", "firstName", "lastName", "email", "dateRegistered", "isActive",
  "staffID", "role", "orderID", "orderDate", "status", "isDispatched",
  "orderLineID", "quantity", "unitPrice", "userID", "username", "passwordHash",
  "regions", "beans", "origins", "itemsTotal", "n",
];
const camel = Object.fromEntries(columnNames.map((name) => [name.toLowerCase(), name]));

// Dates are shown and compared as YYYY-MM-DD text across the site.
function dateText(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fixRow(row) {
  const out = {};
  for (const [key, value] of Object.entries(row)) {
    const lower = key.toLowerCase();
    out[camel[lower] || lower] = value instanceof Date ? dateText(value) : value;
  }
  return out;
}

// Lets the models keep writing "?" placeholders; Oracle wants :1, :2, ...
function positional(sql) {
  let n = 0;
  return sql.replace(/\?/g, () => `:${++n}`);
}

// ---------- Running SQL ----------
// Pass `conn` to run inside a transaction (see transaction below).
// Without it, each statement gets its own connection and commits straight away.
export async function execute(sql, params = [], conn = null) {
  const text = Array.isArray(params) ? positional(sql) : sql;
  if (conn) return await conn.execute(text, params, { autoCommit: false });

  const own = await pool.getConnection();
  try {
    return await own.execute(text, params, { autoCommit: true });
  } finally {
    await own.close();
  }
}

export async function query(sql, params = [], conn = null) {
  const result = await execute(sql, params, conn);
  return (result.rows || []).map(fixRow);
}

export async function queryOne(sql, params = [], conn = null) {
  return (await query(sql, params, conn))[0];
}

// Runs work(conn) and commits; if anything throws, rolls everything back.
export async function transaction(work) {
  const conn = await pool.getConnection();
  try {
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    await conn.close();
  }
}

// Bind definition for a number coming back out of SQL (RETURNING ... INTO, OUT parameters).
export const outNumber = () => ({ dir: oracledb.BIND_OUT, type: oracledb.NUMBER });
