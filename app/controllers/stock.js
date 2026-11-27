// PRESENTATION LAYER (controller) - stock management for Aswin: List, Find, Filter, Add, Edit and
// Delete (or retire when the bean is on past orders). Stock role required on every route.
import render from "../render.js";
import { paginate } from "../tasks/pagination.js";
import { pager } from "../views/pager.js";
import notFoundController from "./notfound.js";
import { requireStock } from "../tasks/auth.js";
import { redirect } from "../tasks/http.js";
import { parseBeanForm } from "../tasks/validate.js";
import { BeanService } from "../tasks/bean-service.js";
import { listRegions } from "../models/regions.js";
import { OrderService } from "../tasks/order-service.js";
import { stockListView, beanFormView } from "../views/stock.js";

const beanService = new BeanService();
const orderService = new OrderService();

// Aswin's area. It has its own login, separate from the customer management area.
function idFrom(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function stockListController(request) {
  const check = requireStock(request);
  if (check.response) return check.response;

  const params = new URL(request.url).searchParams;
  const filters = {
    q: (params.get("q") || "").trim(),
    regionID: idFrom(params.get("region")),
    organic: ["yes", "no"].includes(params.get("organic")) ? params.get("organic") : "",
    stock: ["in", "low", "out"].includes(params.get("stock")) ? params.get("stock") : "",
  };
  return render(
    () => {
      const all = beanService.list({});
      const counts = {
        total: all.length,
        low: all.filter((b) => b.stockStatus === "low").length,
        out: all.filter((b) => b.stockStatus === "out").length,
        pending: orderService.pendingCount(),
      };
      const pg = paginate(beanService.list(filters), params.get("page"), 10);
      return stockListView({
        beans: pg.items, total: pg.total, pagerHtml: pager("/stock", params, pg), regions: listRegions(), filters, notice: params.get("notice") || "", counts,
      });
    },
    { title: "Stock", user: check.user },
  );
}

export async function beanCreateController(request) {
  const check = requireStock(request);
  if (check.response) return check.response;
  const { user } = check;
  const regions = listRegions();

  if (request.method === "POST") {
    const data = parseBeanForm(await request.formData());

    const result = beanService.create(data);
    if (result.error) {
      return render(
        () => beanFormView({ bean: data, regions, selected: data.regionIDs, error: result.error, mode: "create" }),
        { title: "Add bean", status: 400, user },
      );
    }
    return redirect("/stock?notice=added");
  }

  return render(() => beanFormView({ regions, mode: "create" }), { title: "Add bean", user });
}

export async function beanEditController(request) {
  const check = requireStock(request);
  if (check.response) return check.response;
  const { user } = check;

  const id = idFrom(new URL(request.url).searchParams.get("id"));
  const bean = id && beanService.find(id);
  if (!bean) return notFoundController(request);
  const regions = listRegions();

  if (request.method === "POST") {
    const data = parseBeanForm(await request.formData());

    const result = beanService.update(bean, data);
    if (result.error) {
      return render(
        () => beanFormView({
          bean: { ...bean, ...data }, regions, selected: data.regionIDs, error: result.error, mode: "edit",
        }),
        { title: "Edit bean", status: 400, user },
      );
    }
    return redirect("/stock?notice=saved");
  }

  return render(
    () => beanFormView({ bean, regions, selected: beanService.regionIdsFor(bean.beanID), mode: "edit" }),
    { title: "Edit bean", user },
  );
}

export async function beanDeleteController(request) {
  const check = requireStock(request);
  if (check.response) return check.response;
  if (request.method !== "POST") return redirect("/stock");

  const id = idFrom((await request.formData()).get("id"));
  const outcome = beanService.remove(id);
  return redirect(outcome ? `/stock?notice=${outcome}` : "/stock");
}
