import render from "../render.js";
import notFoundController from "./notfound.js";
import { requireStock } from "../tasks/auth.js";
import { redirect } from "../tasks/http.js";
import { parseBeanForm, validateBean } from "../tasks/validate.js";
import {
  listBeans, findBeanById, findBeanByName, countOrderLines,
  createBean, updateBean, deleteBean, LOW_STOCK,
} from "../models/beans.js";
import { listRegions } from "../models/regions.js";
import { stockListView, beanFormView, beanDeleteView } from "../views/stock.js";

// Aswin's area. It has its own login (role "stock"), separate from customer management.

function idFrom(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function pick(value, allowed) {
  return allowed.includes(value) ? value : "";
}

export default async function stockController(request) {
  const check = await requireStock(request);
  if (check.response) return check.response;

  const params = new URL(request.url).searchParams;
  const filters = {
    q: (params.get("q") || "").trim(),
    regionID: idFrom(params.get("region")),
    organic: pick(params.get("organic"), ["yes", "no"]),
    level: pick(params.get("level"), ["in", "low", "out"]),
  };

  const [beans, regions] = await Promise.all([listBeans(filters), listRegions()]);
  return render(
    () => stockListView({
      beans, regions, filters, low: LOW_STOCK, message: params.get("msg") || "",
    }),
    { title: "Stock", user: check.user },
  );
}

async function checkBean(data, currentID = null) {
  const regions = await listRegions();
  let error = validateBean(data, regions.map((r) => r.regionID));
  const clash = !error && await findBeanByName(data.beanName);
  if (clash && clash.beanID !== currentID) error = "A bean with that name already exists.";
  return { error, regions };
}

export async function beanCreateController(request) {
  const check = await requireStock(request);
  if (check.response) return check.response;

  if (request.method === "POST") {
    const data = parseBeanForm(await request.formData());
    const { error, regions } = await checkBean(data);
    if (error) {
      return render(() => beanFormView({ bean: data, regions, error, mode: "create" }),
        { title: "Add bean", status: 400, user: check.user });
    }
    await createBean(data);
    return redirect("/stock?msg=added");
  }

  const regions = await listRegions();
  return render(() => beanFormView({ regions, mode: "create" }), { title: "Add bean", user: check.user });
}

export async function beanEditController(request) {
  const check = await requireStock(request);
  if (check.response) return check.response;

  const id = idFrom(new URL(request.url).searchParams.get("id"));
  const bean = id && await findBeanById(id);
  if (!bean) return notFoundController(request);

  if (request.method === "POST") {
    const data = parseBeanForm(await request.formData());
    const { error, regions } = await checkBean(data, bean.beanID);
    if (error) {
      return render(() => beanFormView({ bean: { ...data, beanID: bean.beanID }, regions, error, mode: "edit" }),
        { title: "Edit bean", status: 400, user: check.user });
    }
    await updateBean(bean.beanID, data);
    return redirect("/stock?msg=saved");
  }

  const regions = await listRegions();
  return render(() => beanFormView({ bean, regions, mode: "edit" }), { title: "Edit bean", user: check.user });
}

// GET shows a confirmation page; POST deletes. Beans already on an order are kept.
export async function beanDeleteController(request) {
  const check = await requireStock(request);
  if (check.response) return check.response;

  const id = request.method === "POST"
    ? idFrom((await request.formData()).get("id"))
    : idFrom(new URL(request.url).searchParams.get("id"));
  const bean = id && await findBeanById(id);
  if (!bean) return notFoundController(request);

  const orderLines = await countOrderLines(bean.beanID);
  if (request.method === "POST" && orderLines === 0) {
    await deleteBean(bean.beanID);
    return redirect("/stock?msg=deleted");
  }

  return render(() => beanDeleteView({ bean, orderLines }),
    { title: "Delete bean", status: request.method === "POST" ? 409 : 200, user: check.user });
}
