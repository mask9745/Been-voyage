// PRESENTATION LAYER (controller) - profile page for staff (admin, stock) and change password for everyone.
import render from "../render.js";
import { deleteSessionsForUser } from "../tasks/sessions.js";
import { getCookie } from "../tasks/cookies.js";
import { requireUser } from "../tasks/auth.js";
import { redirect } from "../tasks/http.js";
import { CustomerService } from "../tasks/customer-service.js";
import { OrderService } from "../tasks/order-service.js";
import { BeanService } from "../tasks/bean-service.js";
import { passwordView, staffProfileView } from "../views/account.js";

const customerService = new CustomerService();
const orderService = new OrderService();
const beanService = new BeanService();

function factsFor(user) {
  if (user.role === "admin") {
    const all = customerService.list({});
    return [["Customers", all.length], ["Active customers", all.filter((c) => c.isActive).length]];
  }
  return [["Coffees listed", beanService.list({}).length], ["Order requests waiting", orderService.pendingCount()]];
}

// Staff go back to My profile, customers back to My account.
function page(user, extra = {}, status = 200) {
  const back = user.role === "customer" ? {} : { back: "/account", backLabel: "Back to my profile" };
  return render(() => passwordView({ ...back, ...extra }), { title: "Change password", status, user });
}

// GET /account - staff profile (customers have My account instead).
export function accountController(request) {
  const check = requireUser(request);
  if (check.response) return check.response;
  if (check.user.role === "customer") return redirect("/profile");
  return render(() => staffProfileView({ user: check.user, facts: factsFor(check.user) }), { title: "My profile", user: check.user });
}

// /account/password - change own password; shown inside the profile for staff.
export async function passwordController(request) {
  const check = requireUser(request);
  if (check.response) return check.response;
  const { user } = check;

  if (request.method === "POST") {
    const form = await request.formData();
    const result = await customerService.changeOwnPassword(
      user, String(form.get("current") || ""), String(form.get("next") || ""), String(form.get("confirm") || ""),
    );
    if (result.error) return page(user, { error: result.error }, 400);
    deleteSessionsForUser(user.userID, getCookie(request, "session")); // log out every other device
    return page(user, { done: true });
  }
  return page(user);
}
