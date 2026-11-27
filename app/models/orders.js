// DATA LAYER - CLASS: OrderRepository. Every SQL statement for orders and order lines lives here.
// An order starts as "Requested" (customer asks), then stock management marks it
// "Confirmed" (stock is reduced) or "Rejected"; the customer can "Cancel" while it is Requested.
import { db } from "../db.js";

// Shared SELECT: one row per order with customer, region, a readable item list and the totals.
const orderSelect = `
  SELECT o.orderID, o.customerID, o.orderDate, o.status,
         c.firstName || ' ' || c.lastName AS customerName,
         r.regionName, r.shippingFee,
         (SELECT GROUP_CONCAT(l.quantity || ' x ' || b.beanName, ', ')
            FROM tblOrderLine l JOIN tblCoffeeBean b ON b.beanID = l.beanID
            WHERE l.orderID = o.orderID) AS items,
         ROUND(COALESCE((SELECT SUM(l.quantity * l.unitPrice) FROM tblOrderLine l WHERE l.orderID = o.orderID), 0), 2) AS itemsTotal
  FROM tblOrder o
  JOIN tblCustomer c ON c.customerID = o.customerID
  JOIN tblRegion r ON r.regionID = c.regionID
`;

// Adds the shipping fee to give the order total (only when the order has items).
function withTotal(row) {
  if (!row) return undefined;
  const hasItems = row.itemsTotal > 0;
  return { ...row, items: row.items || "", total: Math.round((row.itemsTotal + (hasItems ? row.shippingFee : 0)) * 100) / 100 };
}

export class OrderRepository {
  // One customer's orders, newest first.
  listForCustomer(customerID) {
    return db.prepare(`${orderSelect} WHERE o.customerID = ? ORDER BY o.orderDate DESC, o.orderID DESC`)
      .all(customerID).map(withTotal);
  }

  // Orders for stock management: waiting requests first, then the rest.
  listForStock() {
    return db.prepare(`${orderSelect}
      ORDER BY CASE o.status WHEN 'Requested' THEN 0 ELSE 1 END, o.orderDate DESC, o.orderID DESC`)
      .all().map(withTotal);
  }

  countByStatus(status) {
    return db.prepare("SELECT COUNT(*) AS n FROM tblOrder WHERE status = ?").get(status).n;
  }

  findById(orderID) {
    return withTotal(db.prepare(`${orderSelect} WHERE o.orderID = ?`).get(orderID));
  }

  lines(orderID) {
    return db.prepare("SELECT beanID, quantity, unitPrice FROM tblOrderLine WHERE orderID = ?").all(orderID);
  }

  // Creates the order and all its lines together, or nothing at all.
  // onCreated(orderID) runs inside the same transaction, so a cart can be emptied together with the order.
  createRequest(customerID, items, onCreated = null) {
    const today = new Date().toISOString().slice(0, 10);
    db.exec("BEGIN");
    try {
      db.prepare("INSERT INTO tblOrder (customerID, orderDate, status, isDispatched) VALUES (?, ?, 'Requested', 0)")
        .run(customerID, today);
      const orderID = db.lastInsertRowId;
      for (const item of items) {
        db.prepare("INSERT INTO tblOrderLine (orderID, beanID, quantity, unitPrice) VALUES (?, ?, ?, ?)")
          .run(orderID, item.beanID, item.quantity, item.unitPrice);
      }
      if (onCreated) onCreated(orderID);
      db.exec("COMMIT");
      return orderID;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  setStatus(orderID, status) {
    db.prepare("UPDATE tblOrder SET status = ? WHERE orderID = ?").run(status, orderID);
  }

  // Confirms an order: takes the quantities off the stock and sets the status, together.
  // The caller has already checked there is enough stock.
  confirm(orderID, lines) {
    db.exec("BEGIN");
    try {
      for (const line of lines) {
        db.prepare("UPDATE tblCoffeeBean SET stockQuantity = stockQuantity - ? WHERE beanID = ?")
          .run(line.quantity, line.beanID);
      }
      db.prepare("UPDATE tblOrder SET status = 'Confirmed' WHERE orderID = ?").run(orderID);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}

// Kept for the admin and profile pages: a customer's orders.
export function listOrdersForCustomer(customerID) {
  return new OrderRepository().listForCustomer(customerID);
}
