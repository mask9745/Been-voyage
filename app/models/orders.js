import { query } from "../db.js";

export async function listOrdersForCustomer(customerID) {
  return await query(`
    SELECT o.orderID, o.orderDate, o.status,
           ROUND(COALESCE(SUM(l.quantity * l.unitPrice), 0), 2) AS itemsTotal
    FROM tblOrder o
    LEFT JOIN tblOrderLine l ON l.orderID = o.orderID
    WHERE o.customerID = ?
    GROUP BY o.orderID, o.orderDate, o.status
    ORDER BY o.orderDate DESC
  `, [customerID]);
}
