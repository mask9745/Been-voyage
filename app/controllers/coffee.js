import render from "../render.js";
import coffeeView from "../views/coffee.js";
import aboutView from "../views/about.js";
import { getCurrentUser } from "../tasks/auth.js";
import { listCatalogue } from "../models/catalogue.js";
import { listRegions } from "../models/regions.js";
import { findCustomerByUserId } from "../models/customers.js";

export async function coffeeController(request) {
  const user = await getCurrentUser(request);
  const regions = await listRegions();

  // A logged-in customer sees their own region by default; ?region=all shows everything.
  const ownRegionID = user?.role === "customer" ? (await findCustomerByUserId(user.userID))?.regionID ?? null : null;
  const param = new URL(request.url).searchParams.get("region");
  let regionID = param === null ? ownRegionID : Number(param);
  if (!regions.some((r) => r.regionID === regionID)) regionID = null;

  const beans = await listCatalogue(regionID);
  return render(
    () => coffeeView({ beans, regions, regionID, user, ownRegionID }),
    { title: "Our coffee", user, wide: true },
  );
}

export async function aboutController(request) {
  return render(aboutView, { title: "Our story", user: await getCurrentUser(request), wide: true });
}
