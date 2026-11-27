// DATA LAYER - CLASS: CartRepository. Every SQL statement for the shopping cart lives here.
// A cart row belongs to one customer; each line is one coffee and a number of bags. No prices are stored.
import { db } from "../db.js";

export class CartRepository {
  // The customer's cart id, created the first time it is needed.
  cartIdFor(customerID) {
    const found = db.prepare("SELECT cartID FROM tblCart WHERE customerID = ?").get(customerID);
    if (found) return found.cartID;
    db.prepare("INSERT INTO tblCart (customerID) VALUES (?)").run(customerID);
    return db.lastInsertRowId;
  }

  // [{ beanID, quantity }] in the order they were added.
  lines(customerID) {
    return db.prepare(`
      SELECT l.beanID, l.quantity
      FROM tblCartLine l JOIN tblCart c ON c.cartID = l.cartID
      WHERE c.customerID = ? ORDER BY l.cartLineID`).all(customerID);
  }

  quantityOf(customerID, beanID) {
    const row = db.prepare(`
      SELECT l.quantity FROM tblCartLine l JOIN tblCart c ON c.cartID = l.cartID
      WHERE c.customerID = ? AND l.beanID = ?`).get(customerID, beanID);
    return row ? row.quantity : 0;
  }

  // Total number of bags (shown next to the cart link).
  bagCount(customerID) {
    return db.prepare(`
      SELECT COALESCE(SUM(l.quantity), 0) AS n
      FROM tblCartLine l JOIN tblCart c ON c.cartID = l.cartID WHERE c.customerID = ?`).get(customerID).n;
  }

  // Sets the number of bags for a coffee: adds the line, or changes it.
  setQuantity(customerID, beanID, quantity) {
    const cartID = this.cartIdFor(customerID);
    db.prepare(`
      INSERT INTO tblCartLine (cartID, beanID, quantity) VALUES (?, ?, ?)
      ON CONFLICT (cartID, beanID) DO UPDATE SET quantity = excluded.quantity`).run(cartID, beanID, quantity);
    db.prepare("UPDATE tblCart SET updatedAt = datetime('now') WHERE cartID = ?").run(cartID);
  }

  remove(customerID, beanID) {
    db.prepare(`
      DELETE FROM tblCartLine WHERE beanID = ?
      AND cartID = (SELECT cartID FROM tblCart WHERE customerID = ?)`).run(beanID, customerID);
  }

  clear(customerID) {
    db.prepare("DELETE FROM tblCartLine WHERE cartID = (SELECT cartID FROM tblCart WHERE customerID = ?)").run(customerID);
  }
}
