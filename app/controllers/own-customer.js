// PRESENTATION LAYER (helper) - finds the logged-in customer for the shop, cart and order pages.
// The customer always comes from the login, never from an id in the address, so nobody can reach
// another customer's cart or orders. Staff are sent to their own area.
import { requireUser } from "../tasks/auth.js";
import { redirect } from "../tasks/http.js";
import { CustomerService } from "../tasks/customer-service.js";

const customerService = new CustomerService();

export function ownCustomer(request) {
  const check = requireUser(request);
  if (check.response) return check;
  if (check.user.role === "admin") return { response: redirect("/admin") };
  if (check.user.role === "stock") return { response: redirect("/stock") };
  const customer = customerService.findForUser(check.user.userID);
  if (!customer) return { response: redirect("/login") };
  return { user: check.user, customer };
}
