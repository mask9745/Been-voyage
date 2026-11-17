import render from "../render.js";
import notFoundController from "./notfound.js";
import { requireAdmin } from "../tasks/auth.js";
import { redirect } from "../tasks/http.js";
import { hashPassword } from "../tasks/password.js";
import { parseCustomerForm, validateCustomer, validatePassword } from "../tasks/validate.js";
import { findUserByCustomerId, updatePassword } from "../models/users.js";
import {
  listCustomers, findCustomerById, findCustomerByEmail,
  createCustomerAccount, updateCustomer, closeCustomer, anonymiseCustomer,
} from "../models/customers.js";
import { listRegions, findRegionById } from "../models/regions.js";
import { listOrdersForCustomer } from "../models/orders.js";
import { adminListView } from "../views/admin.js";
import { customerDetailView, customerFormView } from "../views/customer.js";

function idFrom(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function adminListController(request) {
  const check = await requireAdmin(request);
  if (check.response) return check.response;

  const params = new URL(request.url).searchParams;
  const filters = {
    q: (params.get("q") || "").trim(),
    regionID: idFrom(params.get("region")),
    status: ["active", "closed"].includes(params.get("status")) ? params.get("status") : "",
  };
  const [customers, regions] = await Promise.all([listCustomers(filters), listRegions()]);
  return render(
    () => adminListView({ customers, regions, filters }),
    { title: "Customers", user: check.user },
  );
}

export async function customerCreateController(request) {
  const check = await requireAdmin(request);
  if (check.response) return check.response;
  const { user } = check;

  if (request.method === "POST") {
    const form = await request.formData();
    const data = parseCustomerForm(form);
    const password = String(form.get("password") || "");

    let error = validateCustomer(data);
    if (!error) error = validatePassword(password);
    if (!error && !(await findRegionById(data.regionID))) error = "Please choose one of the listed regions.";
    if (!error && (await findCustomerByEmail(data.email))) error = "That email is already registered.";

    if (error) {
      const regions = await listRegions();
      return render(
        () => customerFormView({ customer: data, regions, error, mode: "create" }),
        { title: "Add customer", status: 400, user },
      );
    }

    const id = await createCustomerAccount(await hashPassword(password), data);
    return redirect(`/admin/customers/view?id=${id}`);
  }

  const regions = await listRegions();
  return render(
    () => customerFormView({ regions, mode: "create" }),
    { title: "Add customer", user },
  );
}

export async function customerViewController(request) {
  const check = await requireAdmin(request);
  if (check.response) return check.response;

  const id = idFrom(new URL(request.url).searchParams.get("id"));
  const customer = id && await findCustomerById(id);
  if (!customer) return notFoundController(request);

  const orders = await listOrdersForCustomer(customer.customerID);
  return render(
    () => customerDetailView({ customer, orders, admin: true }),
    { title: `${customer.firstName} ${customer.lastName}`, user: check.user },
  );
}

export async function customerEditController(request) {
  const check = await requireAdmin(request);
  if (check.response) return check.response;
  const { user } = check;

  const id = idFrom(new URL(request.url).searchParams.get("id"));
  const customer = id && await findCustomerById(id);
  if (!customer) return notFoundController(request);

  if (request.method === "POST") {
    const form = await request.formData();
    const data = parseCustomerForm(form);
    const newPassword = String(form.get("password") || "");

    let error = validateCustomer(data);
    if (!error && !(await findRegionById(data.regionID))) error = "Please choose one of the listed regions.";
    const clash = await findCustomerByEmail(data.email);
    if (!error && clash && clash.customerID !== customer.customerID) error = "That email is already registered.";
    if (!error && newPassword) error = validatePassword(newPassword);

    if (error) {
      const regions = await listRegions();
      return render(
        () => customerFormView({
          customer: { ...customer, ...data }, regions, error, mode: "edit",
        }),
        { title: "Edit customer", status: 400, user },
      );
    }

    await updateCustomer(customer.customerID, data);
    const login = await findUserByCustomerId(customer.customerID);
    if (newPassword && login) await updatePassword(login.userID, await hashPassword(newPassword));
    return redirect(`/admin/customers/view?id=${customer.customerID}`);
  }

  const regions = await listRegions();
  return render(
    () => customerFormView({ customer, regions, mode: "edit" }),
    { title: "Edit customer", user },
  );
}

// Customers are never deleted. "Close" marks the account inactive.
export async function customerCloseController(request) {
  const check = await requireAdmin(request);
  if (check.response) return check.response;
  if (request.method !== "POST") return redirect("/admin");

  const form = await request.formData();
  const id = idFrom(form.get("id"));
  if (id && await findCustomerById(id)) await closeCustomer(id);
  return redirect(id ? `/admin/customers/view?id=${id}` : "/admin");
}

// GDPR: removes personal details but keeps the record for past orders.
export async function customerAnonymiseController(request) {
  const check = await requireAdmin(request);
  if (check.response) return check.response;
  if (request.method !== "POST") return redirect("/admin");

  const form = await request.formData();
  const id = idFrom(form.get("id"));
  if (id && await findCustomerById(id)) await anonymiseCustomer(id);
  return redirect(id ? `/admin/customers/view?id=${id}` : "/admin");
}
