// DATA LAYER - CLASS: CustomerRepository. Every SQL statement for customers lives here.
import { db } from "../db.js";
import { Customer } from "./customer.js";

const baseSelect = `
  SELECT c.*, r.regionName, u.userID
  FROM tblCustomer c
  JOIN tblRegion r ON r.regionID = c.regionID
  LEFT JOIN users u ON u.customerID = c.customerID
`;

// CLASS: CustomerRepository (data layer). All SQL for tblCustomer lives here
// and every method hands back Customer objects.
export class CustomerRepository {
  // Filter and find: every filter is optional.
  list({ q = "", regionID = null, status = "" } = {}) {
    const where = [];
    const params = [];

    if (q) {
      const like = `%${q}%`;
      where.push("(c.firstName LIKE ? OR c.lastName LIKE ? OR c.email LIKE ? OR (c.firstName || ' ' || c.lastName) LIKE ?)");
      params.push(like, like, like, like);
    }
    if (regionID) {
      where.push("c.regionID = ?");
      params.push(regionID);
    }
    if (status === "active") where.push("c.isActive = 1");
    if (status === "closed") where.push("c.isActive = 0");

    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    return db.prepare(`${baseSelect} ${clause} ORDER BY c.lastName COLLATE NOCASE, c.firstName COLLATE NOCASE`)
      .all(...params)
      .map((row) => Customer.fromRow(row));
  }

  findById(id) {
    return Customer.fromRow(db.prepare(`${baseSelect} WHERE c.customerID = ?`).get(id));
  }

  findByUserId(userID) {
    return Customer.fromRow(db.prepare(`${baseSelect} WHERE u.userID = ?`).get(userID));
  }

  findByEmail(email) {
    return Customer.fromRow(db.prepare(`${baseSelect} WHERE c.email = ?`).get(email));
  }

  // Add: creates the customer and their login together, or neither.
  // The login username is the customer's email address.
  create(passwordHash, data) {
    const today = new Date().toISOString().slice(0, 10);
    db.exec("BEGIN");
    try {
      db.prepare(`
        INSERT INTO tblCustomer (firstName, lastName, email, regionID, dateRegistered, isActive)
        VALUES (?, ?, ?, ?, ?, 1)
      `).run(data.firstName, data.lastName, data.email, data.regionID, today);
      const customerID = db.lastInsertRowId;

      db.prepare("INSERT INTO users (username, passwordHash, role, customerID) VALUES (?, ?, 'customer', ?)")
        .run(data.email, passwordHash, customerID);

      db.exec("COMMIT");
      return customerID;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  // Edit: the login username follows the email address.
  update(id, data) {
    db.exec("BEGIN");
    try {
      db.prepare("UPDATE tblCustomer SET firstName = ?, lastName = ?, email = ?, regionID = ? WHERE customerID = ?")
        .run(data.firstName, data.lastName, data.email, data.regionID, id);
      db.prepare("UPDATE users SET username = ? WHERE customerID = ?").run(data.email, id);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  // Customers are never deleted: closing the account sets isActive = 0
  // so past orders keep pointing at a real customer.
  close(id) {
    db.prepare("UPDATE tblCustomer SET isActive = 0 WHERE customerID = ?").run(id);
  }

  // GDPR: wipe the personal details but keep the row (orders stay valid).
  // The email is unique, so it becomes a placeholder. The login is removed.
  anonymise(id) {
    db.exec("BEGIN");
    try {
      db.prepare(`
        UPDATE tblCustomer
        SET firstName = 'Anonymised', lastName = 'Customer',
            email = 'deleted_' || customerID || '@anon.invalid', isActive = 0
        WHERE customerID = ?
      `).run(id);
      db.prepare("DELETE FROM tblSession WHERE userID IN (SELECT userID FROM users WHERE customerID = ?)").run(id);
      db.prepare("DELETE FROM users WHERE customerID = ?").run(id);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}
