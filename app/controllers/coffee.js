// PRESENTATION LAYER (controller) - public coffee catalogue and single product pages.
// /coffee            search, filter and sort the collection
// /coffee/view?id=1  one coffee on its own page
import render from "../render.js";
import notFoundController from "./notfound.js";
import coffeeView from "../views/coffee.js";
import productView from "../views/product.js";
import { getCurrentUser } from "../tasks/auth.js";
import { BeanService } from "../tasks/bean-service.js";
import { FavouriteService } from "../tasks/favourite-service.js";
import { paginate } from "../tasks/pagination.js";
import { pager } from "../views/pager.js";
import { ROAST_LEVELS, BEAN_TYPES } from "../tasks/validate.js";

const beanService = new BeanService();

// Only accept values from the known lists, so a typed address can never break the page.
const oneOf = (value, list) => (list.includes(value) ? value : "");

export default function coffeeController(request) {
  const user = getCurrentUser(request);
  const params = new URL(request.url).searchParams;
  const origins = beanService.originList();
  const filters = {
    q: (params.get("q") || "").trim().slice(0, 60),
    origin: oneOf(params.get("origin") || "", origins),
    roast: oneOf(params.get("roast") || "", ROAST_LEVELS),
    type: oneOf(params.get("type") || "", BEAN_TYPES),
    organic: params.get("organic") === "yes" ? "yes" : "",
    sort: oneOf(params.get("sort") || "", ["name", "price-asc", "price-desc"]) || "name",
  };

  const beans = beanService.forSale(filters);
  if (filters.sort === "price-asc") beans.sort((a, b) => a.pricePer250g - b.pricePer250g);
  if (filters.sort === "price-desc") beans.sort((a, b) => b.pricePer250g - a.pricePer250g);

  const total = beanService.forSale().length;
  const pg = paginate(beans, params.get("page"), 12);
  return render(() => coffeeView(pg.items, user, { origins, filters, total, shown: pg.total, pagerHtml: pager("/coffee", params, pg) }), { title: "Our coffee - Bean Voyage", user });
}

// Shows one coffee page. Also used by the cart when "add to cart" from a product page fails.
export function renderProduct(request, id, { error = "", status = 200 } = {}) {
  const user = getCurrentUser(request);
  const bean = Number.isInteger(id) && id > 0 ? beanService.findForSale(id) : undefined;
  if (!bean) return notFoundController(request);
  const isFavourite = Boolean(user && user.role === "customer" && user.customerID
    && new FavouriteService().isFavourite(user.customerID, bean.beanID));
  return render(() => productView({ bean, related: beanService.related(bean), user, error, isFavourite }),
    { title: `${bean.beanName} - Bean Voyage`, status, user });
}

export function productController(request) {
  return renderProduct(request, Number(new URL(request.url).searchParams.get("id")));
}
