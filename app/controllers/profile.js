// PRESENTATION LAYER (controller) - a signed-in customer views, edits or closes their own account.
import render from "../render.js";
import { requireUser } from "../tasks/auth.js";
import { redirect } from "../tasks/http.js";
import { deleteSessionsForCustomer } from "../tasks/sessions.js";
import { clearSessionCookie } from "../tasks/cookies.js";
import { CustomerService } from "../tasks/customer-service.js";
import { listOrdersForCustomer } from "../models/orders.js";
import { listRegions } from "../models/regions.js";
import { customerDetailView, customerFormView } from "../views/customer.js";
import { parseCustomerForm } from "../tasks/validate.js";

const customerService = new CustomerService();

// A customer only ever sees and changes their own record: the customer is
// looked up from the logged-in user, never from an id in the address.
function ownCustomer(check) {
  const { user } = check;
  if (user.role === "admin") return { response: redirect("/admin") };
  if (user.role === "stock") return { response: redirect("/stock") };
  const customer = customerService.findForUser(user.userID);
  if (!customer) return { response: redirect("/login") };
  return { customer };
}

export function profileController(request) {
  const check = requireUser(request);
  if (check.response) return check.response;
  const own = ownCustomer(check);
  if (own.response) return own.response;

  const orders = listOrdersForCustomer(own.customer.customerID);
  const sent = new URL(request.url).searchParams.get("notice") === "sent";
  const notice = sent ? "Your order request was sent to our stock team. You can follow it below." : "";
  return render(
    () => customerDetailView({ customer: own.customer, orders, admin: false, notice }),
    { title: "My account", user: check.user },
  );
}

export async function profileEditController(request) {
  const check = requireUser(request);
  if (check.response) return check.response;
  const own = ownCustomer(check);
  if (own.response) return own.response;
  const { customer } = own;

  if (request.method === "POST") {
    const data = parseCustomerForm(await request.formData());

    const result = await customerService.update(customer, data);
    if (result.error) {
      return render(
        () => customerFormView({
          customer: { ...customer, ...data }, regions: listRegions(), error: result.error, mode: "profile",
        }),
        { title: "Update my details", status: 400, user: check.user },
      );
    }
    return redirect("/profile");
  }

  return render(
    () => customerFormView({ customer, regions: listRegions(), mode: "profile" }),
    { title: "Update my details", user: check.user },
  );
}

export function profileCloseController(request) {
  const check = requireUser(request);
  if (check.response) return check.response;
  const own = ownCustomer(check);
  if (own.response) return own.response;
  if (request.method !== "POST") return redirect("/profile");

  customerService.close(own.customer.customerID);
  deleteSessionsForCustomer(own.customer.customerID);
  return redirect("/", { "Set-Cookie": clearSessionCookie(request) });
}
