// MIDDLE LAYER - CLASS: DiscoverService. The rules behind the origin explorer, the flavour finder
// and the brewing guide. It only reads coffees that are for sale and the fixed text in discover-data.js.
import { BeanService } from "./bean-service.js";
import { ORIGIN_GUIDE, GENERAL_ORIGIN, FLAVOURS, BREW_METHODS } from "./discover-data.js";
import { ROAST_LEVELS } from "./validate.js";

export const MIN_WATER = 20;
export const MAX_WATER = 2000;

export class DiscoverService {
  constructor(beans = new BeanService()) {
    this.beans = beans;
  }

  // Every origin that has at least one coffee for sale, with its guide text and coffees.
  origins() {
    const sale = this.beans.forSale();
    return this.beans.originList().map((country) => {
      const list = sale.filter((b) => b.originCountry === country);
      return {
        country,
        guide: ORIGIN_GUIDE[country] || GENERAL_ORIGIN,
        beans: list,
        cheapest: Math.min(...list.map((b) => b.pricePer250g)),
      };
    });
  }

  origin(country) {
    return this.origins().find((o) => o.country === country);
  }

  flavours() { return FLAVOURS; }
  brewMethods() { return BREW_METHODS; }
  brewMethod(id) { return BREW_METHODS.find((m) => m.id === id); }

  // Ranks the coffees for sale against what the visitor likes. Returns [{ bean, score, reasons }],
  // best first. Only coffees that match at least one wish are returned.
  findFlavours({ flavour = "", roast = "", brew = "", organic = false } = {}) {
    const family = FLAVOURS.find((f) => f.id === flavour);
    const method = this.brewMethod(brew);
    const wanted = ROAST_LEVELS.includes(roast) ? roast : "";
    if (!family && !wanted && !method) return [];

    const results = [];
    for (const bean of this.beans.forSale()) {
      if (organic && !bean.isOrganic) continue;
      let score = 0;
      const reasons = [];
      if (family) {
        const text = `${bean.tastingNotes || ""} ${bean.description || ""}`.toLowerCase();
        const hits = family.words.filter((w) => text.includes(w));
        if (hits.length) {
          score += 3 * Math.min(hits.length, 2);
          reasons.push(`Tastes of ${hits.slice(0, 2).join(" and ")}`);
        }
      }
      if (wanted && bean.roastLevel === wanted) {
        score += 2;
        reasons.push(`${wanted} roast`);
      }
      if (method && method.roasts.includes(bean.roastLevel)) {
        score += 1;
        reasons.push(`Suits ${method.name.toLowerCase()}`);
      }
      // A coffee must match the taste or the roast the visitor asked for, not only the brewing method.
      const matchedMain = (family && score >= 3) || (wanted && bean.roastLevel === wanted);
      if (score > 0 && (matchedMain || (!family && !wanted))) results.push({ bean, score, reasons });
    }
    return results.sort((a, b) => b.score - a.score || a.bean.beanName.localeCompare(b.bean.beanName));
  }

  // Grams of coffee for an amount of water, rounded to one decimal. Returns { error } for a bad amount.
  dose(method, water) {
    if (!Number.isInteger(water) || water < MIN_WATER || water > MAX_WATER) {
      return { error: `Choose between ${MIN_WATER} and ${MAX_WATER} ml of water.` };
    }
    return { water, coffee: Math.round((water / method.ratio) * 10) / 10 };
  }

  // Coffees that suit a brewing method (by roast), up to `limit`.
  coffeesFor(method, limit = 3) {
    return this.beans.forSale().filter((b) => method.roasts.includes(b.roastLevel)).slice(0, limit);
  }
}
