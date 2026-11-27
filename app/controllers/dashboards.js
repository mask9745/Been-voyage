// PRESENTATION LAYER (controller) - the two staff dashboards.
// /admin/dashboard  customer management only (admin role)   /stock/dashboard  stock management only (stock role)
import render from "../render.js";
import { requireAdmin, requireStock } from "../tasks/auth.js";
import { AnalyticsService } from "../tasks/analytics-service.js";
import { OrderService } from "../tasks/order-service.js";
import { adminDashboardView } from "../views/admin-dashboard.js";
import { stockDashboardView } from "../views/stock-dashboard.js";

const analytics = new AnalyticsService();
const orderService = new OrderService();

export function adminDashboardController(request) {
  const check = requireAdmin(request);
  if (check.response) return check.response;
  return render(() => adminDashboardView(analytics.forAdmin()), { title: "Dashboard - Customer management", user: check.user });
}

export function stockDashboardController(request) {
  const check = requireStock(request);
  if (check.response) return check.response;
  return render(() => stockDashboardView(analytics.forStock(), orderService.pendingCount()), { title: "Dashboard - Stock management", user: check.user });
}
