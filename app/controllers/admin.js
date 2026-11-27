// PRESENTATION LAYER (controller) - customer management for the admin (Dipsagar):
// List, Find, Filter, Add, View, Edit, Close and Anonymise. Admin role required on every route.
import render from "../render.js";
import { paginate } from "../tasks/pagination.js";
import { pager } from "../views/pager.js";
import { deleteSessionsForCustomer } from "../tasks/sessions.js";
import notFoundController from "./notfound.js";
import { requireAdmin } from "../tasks/auth.js";
import { redirect } from "../tasks/http.js";
import { parseCustomerForm } from "../tasks/validate.js";
import { CustomerService } from "../tasks/customer-service.js";
import { listRegions } from "../models/regions.js";
import { listOrdersForCustomer } from "../models/orders.js";
import { adminListView } from "../views/admin.js";
import { customerDetailView, customerFormView } from "../views/customer.js";

const customerService = new CustomerService();

function idFrom(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function adminListController(request) {
  const check = requireAdmin(request);
  if (check.response) return check.response;

  const params = new URL(request.url).searchParams;
  const filters = {
    q: (params.get("q") || "").trim(),
    regionID: idFrom(params.get("region")),
    status: ["active", "closed"].includes(params.get("status")) ? params.get("status") : "",
  };
  const pg = paginate(customerService.list(filters), params.get("page"), 10);
  const customers = pg.items;
  return render(
    () => {
      const everyone = customerService.list({});
      const counts = {
        total: everyone.length,
        active: everyone.filter((c) => c.isActive).length,
        closed: everyone.filter((c) => !c.isActive).length,
      };
      return adminListView({ customers, regions: listRegions(), filters, counts, perRegion: customerService.perRegion(), total: pg.total, pagerHtml: pager("/admin", params, pg) });
    },
    { title: "Customers", user: check.user },
  );
}

export async function customerCreateController(request) {
  const check = requireAdmin(request);
  if (check.response) return check.response;
  const { user } = check;

  if (request.method === "POST") {
    const form = await request.formData();
    const data = parseCustomerForm(form);
    const password = String(form.get("password") || "");

    const result = await customerService.register(data, password);
    if (result.error) {
      return render(
        () => customerFormView({ customer: data, regions: listRegions(), error: result.error, mode: "create" }),
        { title: "Add customer", status: 400, user },
      );
    }
    return redirect(`/admin/customers/view?id=${result.customerID}`);
  }

  return render(
    () => customerFormView({ regions: listRegions(), mode: "create" }),
    { title: "Add customer", user },
  );
}

export function customerViewController(request) {
  const check = requireAdmin(request);
  if (check.response) return check.response;

  const id = idFrom(new URL(request.url).searchParams.get("id"));
  const customer = id && customerService.find(id);
  if (!customer) return notFoundController(request);

  return render(
    () => customerDetailView({ customer, orders: listOrdersForCustomer(customer.customerID), admin: true }),
    { title: customer.fullName, user: check.user },
  );
}

export async function customerPasswordController(request) {
  const check = requireAdmin(request);
  if (check.response) return check.response;
  if (request.method !== "POST") return redirect("/admin");
  const form = await request.formData();
  const id = idFrom(form.get("id"));
  const customer = id && customerService.find(id);
  if (!customer) return notFoundController(request);
  const result = await customerService.resetPassword(id, String(form.get("newPassword") || ""));
  if (!result.error) deleteSessionsForCustomer(id);
  return render(
    () => customerDetailView({ customer, orders: listOrdersForCustomer(id), admin: true, error: result.error || "", notice: result.error ? "" : "Password reset. Tell the customer their new password." }),
    { title: customer.fullName, status: result.error ? 400 : 200, user: check.user },
  );
}

export async function customerEditController(request) {
  const check = requireAdmin(request);
  if (check.response) return check.response;
  const { user } = check;

  const id = idFrom(new URL(request.url).searchParams.get("id"));
  const customer = id && customerService.find(id);
  if (!customer) return notFoundController(request);

  if (request.method === "POST") {
    const form = await request.formData();
    const data = parseCustomerForm(form);
    const newPassword = String(form.get("password") || "");

    const result = await customerService.update(customer, data, { byAdmin: true, newPassword });
    if (result.error) {
      return render(
        () => customerFormView({
          customer: { ...customer, ...data }, regions: listRegions(), error: result.error, mode: "edit",
        }),
        { title: "Edit customer", status: 400, user },
      );
    }
    return redirect(`/admin/customers/view?id=${customer.customerID}`);
  }

  return render(
    () => customerFormView({ customer, regions: listRegions(), mode: "edit" }),
    { title: "Edit customer", user },
  );
}

// Customers are never deleted. "Close" marks the account inactive.
export async function customerCloseController(request) {
  const check = requireAdmin(request);
  if (check.response) return check.response;
  if (request.method !== "POST") return redirect("/admin");

  const id = idFrom((await request.formData()).get("id"));
  customerService.close(id);
  if (id) deleteSessionsForCustomer(id);
  return redirect(id ? `/admin/customers/view?id=${id}` : "/admin");
}

// GDPR: removes personal details but keeps the record for past orders.
export async function customerAnonymiseController(request) {
  const check = requireAdmin(request);
  if (check.response) return check.response;
  if (request.method !== "POST") return redirect("/admin");

  const id = idFrom((await request.formData()).get("id"));
  customerService.anonymise(id);
  if (id) deleteSessionsForCustomer(id);
  return redirect(id ? `/admin/customers/view?id=${id}` : "/admin");
}
