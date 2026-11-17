import render from "../render.js";
import homeView from "../views/home.js";
import { getCurrentUser } from "../tasks/auth.js";
import { listCatalogue, catalogueStats } from "../models/catalogue.js";
import { listRegions } from "../models/regions.js";

export default async function homeController(request) {
  const user = await getCurrentUser(request);
  const [beans, regions, stats] = await Promise.all([listCatalogue(), listRegions(), catalogueStats()]);
  return render(
    () => homeView({ beans, regions, stats, user }),
    { user, wide: true },
  );
}
