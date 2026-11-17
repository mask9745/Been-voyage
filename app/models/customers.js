import { execute, query, queryOne, transaction, outNumber } from "../db.js";

// Adding, editing, closing and anonymising customers go through the stored
// procedures in sql/customer_procedures.sql.

const baseSelect = `
  SELECT c.*, r.regionName, u.userID
  FROM tblCustomer c
  JOIN tblRegion r ON r.regionID = c.regionID
  LEFT JOIN users u ON u.customerID = c.customerID
`;

// Filter and find: every filter is optional.
export async function listCustomers({ q = "", regionID = null, status = "" } = {}) {
  const where = [];
  const params = [];

  if (q) {
    // Oracle's LIKE is case-sensitive, so both sides are lower-cased.
    const like = `%${q.toLowerCase()}%`;
    where.push(`(LOWER(c.firstName) LIKE ? OR LOWER(c.lastName) LIKE ? OR LOWER(c.email) LIKE ?
                 OR LOWER(c.firstName || ' ' || c.lastName) LIKE ?)`);
    params.push(like, like, like, like);
  }
  if (regionID) {
    where.push("c.regionID = ?");
    params.push(regionID);
  }
  if (status === "active") where.push("c.isActive = 1");
  if (status === "closed") where.push("c.isActive = 0");

  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  return await query(`${baseSelect} ${clause} ORDER BY LOWER(c.lastName), LOWER(c.firstName)`, params);
}

export async function findCustomerById(id) {
  return await queryOne(`${baseSelect} WHERE c.customerID = ?`, [id]);
}

export async function findCustomerByUserId(userID) {
  return await queryOne(`${baseSelect} WHERE u.userID = ?`, [userID]);
}

export async function findCustomerByEmail(email) {
  return await queryOne(`${baseSelect} WHERE c.email = ?`, [email]);
}

// Add: creates the customer and their login together, or neither.
// The login username is the customer's email address.
export async function createCustomerAccount(passwordHash, data) {
  return await transaction(async (conn) => {
    const result = await execute(
      "BEGIN sp_add_customer(:first, :last, :email, :region, :id); END;",
      { first: data.firstName, last: data.lastName, email: data.email, region: data.regionID, id: outNumber() },
      conn,
    );
    const customerID = result.outBinds.id;

    await execute(
      "INSERT INTO users (username, passwordHash, role, customerID) VALUES (?, ?, 'customer', ?)",
      [data.email, passwordHash, customerID],
      conn,
    );
    return customerID;
  });
}

// Edit: the login username follows the email address.
export async function updateCustomer(id, data) {
  await transaction(async (conn) => {
    await execute(
      "BEGIN sp_edit_customer(:id, :first, :last, :email, :region); END;",
      { id, first: data.firstName, last: data.lastName, email: data.email, region: data.regionID },
      conn,
    );
    await execute("UPDATE users SET username = ? WHERE customerID = ?", [data.email, id], conn);
  });
}

// Customers are never deleted: closing the account sets isActive = 0
// so past orders keep pointing at a real customer.
export async function closeCustomer(id) {
  await execute("BEGIN sp_close_customer(:id); END;", { id });
}

// GDPR: wipe the personal details but keep the row (orders stay valid).
// The email is unique, so it becomes a placeholder. The login is removed.
export async function anonymiseCustomer(id) {
  await transaction(async (conn) => {
    await execute("BEGIN sp_anonymise_customer(:id); END;", { id }, conn);
    await execute("DELETE FROM users WHERE customerID = ?", [id], conn);
  });
}
