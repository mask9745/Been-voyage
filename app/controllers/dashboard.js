// PRESENTATION LAYER (controller) - the customer dashboard.
// /dashboard          welcome, order tracking, recent orders, favourites
// /orders/reorder     put an earlier order back into the cart (POST)
// /favourites/toggle  save or remove a favourite coffee (POST)
import render from "../render.js";
import { ownCustomer } from "./own-customer.js";
import { redirect } from "../tasks/http.js";
import { DashboardService } from "../tasks/dashboard-service.js";
import { FavouriteService } from "../tasks/favourite-service.js";
import { dashboardView } from "../views/dashboard.js";

const dashboard = new DashboardService();
const favourites = new FavouriteService();

export function dashboardController(request) {
  const own = ownCustomer(request);
  if (own.response) return own.response;
  const params = new URL(request.url).searchParams;
  const notice = params.get("notice") === "favourite" ? "Your favourites were updated." : "";
  const error = params.get("error") || "";
  return render(
    () => dashboardView({ customer: own.customer, data: dashboard.view(own.customer), notice, error }),
    { title: "My dashboard - Bean Voyage", user: own.user },
  );
}

export async function reorderController(request) {
  const own = ownCustomer(request);
  if (own.response) return own.response;
  if (request.method !== "POST") return redirect("/dashboard");

  const form = await request.formData();
  const result = dashboard.reorder(own.customer, Number(form.get("orderID")));
  if (result.error) return redirect(`/dashboard?error=${encodeURIComponent(result.error)}`);
  return redirect("/cart?notice=added");
}

// After saving, go back to the page the customer came from (only our own pages are allowed).
export async function favouriteToggleController(request) {
  const own = ownCustomer(request);
  if (own.response) return own.response;
  if (request.method !== "POST") return redirect("/dashboard");

  const form = await request.formData();
  const beanID = Number(form.get("beanID"));
  favourites.toggle(own.customer.customerID, beanID);
  const back = String(form.get("back") || "");
  const safe = /^\/(dashboard|coffee\/view\?id=\d+|shop)$/.test(back) ? back : "/dashboard";
  return redirect(safe);
}
