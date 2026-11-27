// MIDDLE LAYER - CLASS: AnalyticsService. Turns the raw figures into what each dashboard shows.
// Customer management (admin) sees customers and money; stock management sees coffee and stock.
import { AnalyticsRepository } from "../models/analytics.js";

export class AnalyticsService {
  constructor(repository = new AnalyticsRepository()) {
    this.repository = repository;
  }

  forAdmin() {
    const r = this.repository;
    const counts = r.customerCounts();
    const sales = r.sales();
    return {
      customers: {
        total: counts.total,
        active: counts.active,
        closed: counts.total - counts.active,
        newLast30: counts.newLast30,
        withOrders: counts.withOrders,
      },
      sales,
      average: sales.all.orders ? Math.round((sales.all.revenue / sales.all.orders) * 100) / 100 : 0,
      perRegion: r.customersPerRegion(),
      salesByRegion: r.salesByRegion(),
      byStatus: r.ordersByStatus(),
      topCustomers: r.topCustomers(5),
      recentCustomers: r.recentCustomers(5),
    };
  }

  forStock() {
    const r = this.repository;
    const stock = r.stockFigures();
    return {
      stock: { ...stock, value: Math.round(stock.value * 100) / 100 },
      sales: r.sales(),
      byStatus: r.ordersByStatus(),
      topBeans: r.topBeans(5),
      byOrigin: r.stockByOrigin(),
      restock: r.restock(8),
    };
  }
}
