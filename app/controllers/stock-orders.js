// PRESENTATION LAYER (controller) - stock management (Aswin) sees order requests and confirms or rejects them.
import render from "../render.js";
import { paginate } from "../tasks/pagination.js";
import { pager } from "../views/pager.js";
import { requireStock } from "../tasks/auth.js";
import { redirect } from "../tasks/http.js";
import { OrderService } from "../tasks/order-service.js";
import { stockOrdersView } from "../views/stock-orders.js";

const orderService = new OrderService();

export function stockOrdersController(request) {
  const check = requireStock(request);
  if (check.response) return check.response;
  const params = new URL(request.url).searchParams;
  const pg = paginate(orderService.forStock(params.get("status") || ""), params.get("page"), 10);
  return render(
    () => stockOrdersView({ orders: pg.items, pagerHtml: pager("/stock/orders", params, pg), filter: params.get("status") || "", notice: params.get("notice") || "", error: params.get("error") || "" }),
    { title: "Order requests", user: check.user },
  );
}

// Moves a confirmed order along (Processing, Dispatched, Delivered).
export async function orderStatusController(request) {
  const check = requireStock(request);
  if (check.response) return check.response;
  if (request.method !== "POST") return redirect("/stock/orders");
  const form = await request.formData();
  const result = orderService.updateStatus(Number(form.get("orderID")), String(form.get("status") || ""));
  if (result.error) return redirect(`/stock/orders?error=${encodeURIComponent(result.error)}`);
  return redirect("/stock/orders?notice=updated");
}

// One controller for both buttons: action is "confirm" or "reject".
export function orderDecisionController(action) {
  return async (request) => {
    const check = requireStock(request);
    if (check.response) return check.response;
    if (request.method !== "POST") return redirect("/stock/orders");

    const form = await request.formData();
    const orderID = Number(form.get("orderID"));
    const result = action === "confirm" ? orderService.confirm(orderID) : orderService.reject(orderID);
    if (result.error) return redirect(`/stock/orders?error=${encodeURIComponent(result.error)}`);
    return redirect(`/stock/orders?notice=${action === "confirm" ? "confirmed" : "rejected"}`);
  };
}
