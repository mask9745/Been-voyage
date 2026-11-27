// PRESENTATION LAYER (controller) - shows the home page / main menu for the current user.
import render from "../render.js";
import homeView from "../views/home.js";
import { getCurrentUser } from "../tasks/auth.js";
import { BeanService } from "../tasks/bean-service.js";

const beanService = new BeanService();

export default function homeController(request) {
  const user = getCurrentUser(request);
  const stats = beanService.stats();
  const forSale = beanService.forSale();
  const featured = forSale.slice(0, 4);
  const counts = {};
  for (const b of forSale) counts[b.originCountry] = (counts[b.originCountry] || 0) + 1;
  const origins = Object.entries(counts).sort().map(([country, count]) => ({ country, count }));
  const regions = beanService.regionSummary();
  return render(() => homeView({ stats, featured, origins, regions, user }), { title: "Bean Voyage - coffee from every corner of the world", user });
}
