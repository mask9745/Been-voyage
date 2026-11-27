// PRESENTATION LAYER (controller) - the customer's shop: browse beans and add them to the cart,
// and cancel an order request that is still waiting. Only logged-in customers can use these pages.
import render from "../render.js";
import { ownCustomer } from "./own-customer.js";
import { redirect } from "../tasks/http.js";
import { OrderService } from "../tasks/order-service.js";
import { listRegions } from "../models/regions.js";
import { shopView } from "../views/shop.js";

const orderService = new OrderService();

// ?show=mine (default), all, or a region id.
export function showShop(own, { error = "", notice = "", quantities = {}, status = 200, show = "mine" } = {}) {
  const regions = listRegions();
  const regionID = show === "mine" ? own.customer.regionID : show === "all" ? null : Number(show) || own.customer.regionID;
  const shown = show === "all" ? "all" : String(regionID);
  return render(
    () => shopView({ beans: orderService.shopFor(regionID), customer: own.customer, regions, show: shown, error, notice, quantities }),
    { title: "Shop - Bean Voyage", status, user: own.user },
  );
}

export function shopController(request) {
  const own = ownCustomer(request);
  if (own.response) return own.response;
  const params = new URL(request.url).searchParams;
  return showShop(own, { notice: params.get("notice") || "", show: params.get("show") || "mine" });
}

export async function orderCancelController(request) {
  const own = ownCustomer(request);
  if (own.response) return own.response;
  if (request.method !== "POST") return redirect("/profile");

  const form = await request.formData();
  orderService.cancel(Number(form.get("orderID")), own.customer.customerID);
  return redirect("/profile");
}
