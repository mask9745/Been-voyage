import render from "../render.js";
import { requireUser } from "../tasks/auth.js";
import { redirect } from "../tasks/http.js";
import { deleteSession } from "../tasks/sessions.js";
import { findCustomerByUserId, findCustomerByEmail, updateCustomer, closeCustomer } from "../models/customers.js";
import { listOrdersForCustomer } from "../models/orders.js";
import { listCatalogue } from "../models/catalogue.js";
import { listRegions, findRegionById } from "../models/regions.js";
import { customerDetailView, customerFormView } from "../views/customer.js";
import { parseCustomerForm, validateCustomer } from "../tasks/validate.js";

// A customer only ever sees and changes their own record: the customer is
// looked up from the logged-in user, never from an id in the address.
async function ownCustomer(check) {
  const { user } = check;
  if (user.role === "admin") return { response: redirect("/admin") };
  if (user.role === "stock") return { response: redirect("/stock") };
  const customer = await findCustomerByUserId(user.userID);
  if (!customer) return { response: redirect("/login") };
  return { customer };
}

export async function profileController(request) {
  const check = await requireUser(request);
  if (check.response) return check.response;
  const own = await ownCustomer(check);
  if (own.response) return own.response;

  const orders = await listOrdersForCustomer(own.customer.customerID);
  const beans = await listCatalogue(own.customer.regionID);
  return render(
    () => customerDetailView({ customer: own.customer, orders, beans, admin: false }),
    { title: "My account", user: check.user },
  );
}

export async function profileEditController(request) {
  const check = await requireUser(request);
  if (check.response) return check.response;
  const own = await ownCustomer(check);
  if (own.response) return own.response;
  const { customer } = own;

  if (request.method === "POST") {
    const form = await request.formData();
    const data = parseCustomerForm(form);

    let error = validateCustomer(data);
    if (!error && !(await findRegionById(data.regionID))) error = "Please choose one of the listed regions.";
    const clash = await findCustomerByEmail(data.email);
    if (!error && clash && clash.customerID !== customer.customerID) {
      error = "That email is already registered to another account.";
    }

    if (error) {
      const regions = await listRegions();
      return render(
        () => customerFormView({
          customer: { ...customer, ...data }, regions, error, mode: "profile",
        }),
        { title: "Update my details", status: 400, user: check.user },
      );
    }

    await updateCustomer(customer.customerID, data);
    return redirect("/profile");
  }

  const regions = await listRegions();
  return render(
    () => customerFormView({ customer, regions, mode: "profile" }),
    { title: "Update my details", user: check.user },
  );
}

export async function profileCloseController(request) {
  const check = await requireUser(request);
  if (check.response) return check.response;
  const own = await ownCustomer(check);
  if (own.response) return own.response;
  if (request.method !== "POST") return redirect("/profile");

  await closeCustomer(own.customer.customerID);
  const match = (request.headers.get("Cookie") || "").match(/session=([^;]+)/);
  if (match) deleteSession(match[1]);
  return redirect("/", { "Set-Cookie": "session=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax" });
}
