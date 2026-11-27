// PRESENTATION LAYER (controller) - the public discovery pages.
// /origins  /origins/view?country=  the origin explorer     /flavours  the flavour finder
// /brewing  the brewing guide (?method=pour-over&water=300 shows the right amount of coffee)
import render from "../render.js";
import notFoundController from "./notfound.js";
import { getCurrentUser } from "../tasks/auth.js";
import { DiscoverService, MIN_WATER, MAX_WATER } from "../tasks/discover-service.js";
import { ROAST_LEVELS } from "../tasks/validate.js";
import { originsView, originView, flavourView, brewingView } from "../views/discover.js";

const discover = new DiscoverService();

export function originsController(request) {
  const user = getCurrentUser(request);
  return render(() => originsView(discover.origins()), { title: "Explore our origins - Bean Voyage", user });
}

export function originController(request) {
  const user = getCurrentUser(request);
  const country = (new URL(request.url).searchParams.get("country") || "").slice(0, 60);
  const origin = discover.origin(country);
  if (!origin) return notFoundController(request);
  return render(() => originView(origin), { title: `${origin.country} coffee - Bean Voyage`, user });
}

export function flavourController(request) {
  const user = getCurrentUser(request);
  const params = new URL(request.url).searchParams;
  const asked = params.has("flavour") || params.has("roast") || params.has("brew");
  const choice = {
    flavour: discover.flavours().some((f) => f.id === params.get("flavour")) ? params.get("flavour") : "",
    roast: ROAST_LEVELS.includes(params.get("roast")) ? params.get("roast") : "",
    brew: discover.brewMethod(params.get("brew")) ? params.get("brew") : "",
    organic: params.get("organic") === "yes",
  };
  const hasChoice = Boolean(choice.flavour || choice.roast || choice.brew);
  const results = asked && hasChoice ? discover.findFlavours(choice) : null;
  return render(
    () => flavourView({ flavours: discover.flavours(), methods: discover.brewMethods(), choice, results, needChoice: asked && !hasChoice }),
    { title: "Find your flavour - Bean Voyage", user },
  );
}

export function brewingController(request) {
  const user = getCurrentUser(request);
  const params = new URL(request.url).searchParams;
  const method = discover.brewMethod(params.get("method")) || discover.brewMethods()[0];
  const rawWater = params.get("water");
  const water = rawWater === null || rawWater === "" ? method.defaultWater : Number(rawWater);
  const dose = discover.dose(method, water);
  const status = dose.error ? 400 : 200;
  const shown = dose.error ? discover.dose(method, method.defaultWater) : dose;
  return render(
    () => brewingView({
      methods: discover.brewMethods(), method, dose: shown, error: dose.error || "",
      water: dose.error ? String(rawWater).slice(0, 8) : water, coffees: discover.coffeesFor(method),
      limits: { min: MIN_WATER, max: MAX_WATER },
    }),
    { title: `${method.name} guide - Bean Voyage`, status, user },
  );
}
