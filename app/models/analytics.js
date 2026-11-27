// DATA LAYER - CLASS: AnalyticsRepository. Read-only SQL for the admin and stock dashboards.
// "Sales" are orders that stock management accepted: Placed, Confirmed, Processing, Dispatched, Delivered.
// Requested, Rejected and Cancelled orders are never counted as sales. Order total = lines + region shipping fee.
import { db } from "../db.js";

const SALE = "('Placed','Confirmed','Processing','Dispatched','Delivered')";

// One row per order with its total, used by several queries.
const orderTotals = `
  SELECT o.orderID, o.customerID, o.orderDate, o.status, c.regionID, r.regionName,
         COALESCE((SELECT SUM(l.quantity * l.unitPrice) FROM tblOrderLine l WHERE l.orderID = o.orderID), 0) AS itemsTotal,
         r.shippingFee
  FROM tblOrder o
  JOIN tblCustomer c ON c.customerID = o.customerID
  JOIN tblRegion r ON r.regionID = c.regionID`;

const round = (n) => Math.round((n || 0) * 100) / 100;

export class AnalyticsRepository {
  ordersByStatus() {
    return db.prepare("SELECT status, COUNT(*) AS n FROM tblOrder GROUP BY status ORDER BY n DESC, status").all();
  }

  // Number of sales and the money they brought in (items + shipping), all time and the last 30 days.
  sales() {
    const sum = (where) => {
      const row = db.prepare(`
        SELECT COUNT(*) AS n, COALESCE(SUM(itemsTotal + shippingFee), 0) AS money
        FROM (${orderTotals}) t WHERE status IN ${SALE} AND itemsTotal > 0 ${where}`).get();
      return { orders: row.n, revenue: round(row.money) };
    };
    return { all: sum(""), last30: sum("AND orderDate >= date('now', '-30 day')") };
  }

  salesByRegion() {
    return db.prepare(`
      SELECT r.regionName,
             COUNT(t.orderID) AS orders,
             COALESCE(SUM(t.itemsTotal + t.shippingFee), 0) AS revenue
      FROM tblRegion r
      LEFT JOIN (${orderTotals}) t ON t.regionID = r.regionID AND t.status IN ${SALE} AND t.itemsTotal > 0
      GROUP BY r.regionID ORDER BY revenue DESC, r.regionName`).all()
      .map((r) => ({ ...r, revenue: round(r.revenue) }));
  }

  topBeans(limit = 5) {
    return db.prepare(`
      SELECT b.beanID, b.beanName, b.originCountry,
             SUM(l.quantity) AS bags, SUM(l.quantity * l.unitPrice) AS revenue
      FROM tblOrderLine l
      JOIN tblOrder o ON o.orderID = l.orderID AND o.status IN ${SALE}
      JOIN tblCoffeeBean b ON b.beanID = l.beanID
      GROUP BY b.beanID ORDER BY bags DESC, b.beanName LIMIT ?`).all(limit)
      .map((r) => ({ ...r, revenue: round(r.revenue) }));
  }

  topCustomers(limit = 5) {
    return db.prepare(`
      SELECT c.customerID, c.firstName || ' ' || c.lastName AS name, c.isActive,
             COUNT(t.orderID) AS orders, SUM(t.itemsTotal + t.shippingFee) AS spent
      FROM (${orderTotals}) t JOIN tblCustomer c ON c.customerID = t.customerID
      WHERE t.status IN ${SALE} AND t.itemsTotal > 0
      GROUP BY c.customerID ORDER BY spent DESC, name LIMIT ?`).all(limit)
      .map((r) => ({ ...r, spent: round(r.spent) }));
  }

  customerCounts() {
    return db.prepare(`
      SELECT COUNT(*) AS total,
             COALESCE(SUM(isActive), 0) AS active,
             COALESCE(SUM(CASE WHEN dateRegistered >= date('now', '-30 day') THEN 1 ELSE 0 END), 0) AS newLast30,
             (SELECT COUNT(DISTINCT customerID) FROM tblOrder) AS withOrders
      FROM tblCustomer`).get();
  }

  customersPerRegion() {
    return db.prepare(`
      SELECT r.regionName, COUNT(c.customerID) AS n
      FROM tblRegion r LEFT JOIN tblCustomer c ON c.regionID = r.regionID
      GROUP BY r.regionID ORDER BY n DESC, r.regionName`).all();
  }

  recentCustomers(limit = 5) {
    return db.prepare(`
      SELECT c.customerID, c.firstName || ' ' || c.lastName AS name, r.regionName, c.dateRegistered, c.isActive
      FROM tblCustomer c JOIN tblRegion r ON r.regionID = c.regionID
      ORDER BY c.customerID DESC LIMIT ?`).all(limit);
  }

  // Beans that are still sold (they have at least one region): stock numbers.
  stockFigures() {
    return db.prepare(`
      SELECT COUNT(*) AS beans,
             COALESCE(SUM(stockQuantity), 0) AS bags,
             COALESCE(SUM(stockQuantity * pricePer250g), 0) AS value,
             COALESCE(SUM(CASE WHEN stockQuantity = 0 THEN 1 ELSE 0 END), 0) AS outOfStock,
             COALESCE(SUM(CASE WHEN stockQuantity BETWEEN 1 AND 10 THEN 1 ELSE 0 END), 0) AS low
      FROM tblCoffeeBean b WHERE EXISTS (SELECT 1 FROM tblBeanRegion br WHERE br.beanID = b.beanID)`).get();
  }

  stockByOrigin() {
    return db.prepare(`
      SELECT originCountry, SUM(stockQuantity) AS bags
      FROM tblCoffeeBean b WHERE EXISTS (SELECT 1 FROM tblBeanRegion br WHERE br.beanID = b.beanID)
      GROUP BY originCountry ORDER BY bags DESC, originCountry`).all();
  }

  // Sold beans with 10 bags or fewer left, lowest first: what to restock.
  restock(limit = 8) {
    return db.prepare(`
      SELECT beanID, beanName, originCountry, stockQuantity
      FROM tblCoffeeBean b
      WHERE stockQuantity <= 10 AND EXISTS (SELECT 1 FROM tblBeanRegion br WHERE br.beanID = b.beanID)
      ORDER BY stockQuantity, beanName LIMIT ?`).all(limit);
  }
}
