// MIDDLE LAYER - CLASS: BeanService. Business rules for stock: validation, duplicates,
// region checks and delete-or-retire. Controllers call this, never the SQL directly.
import { BeanRepository } from "../models/beans.js";
import { listRegions } from "../models/regions.js";
import { validateBean } from "./validate.js";

// CLASS: BeanService (middle layer). The business rules for beans:
// validation, known regions, no duplicate bean, and delete versus retire.
// The controllers call this class and never touch the database directly.
export class BeanService {
  constructor(repository = new BeanRepository()) {
    this.repository = repository;
  }

  list(filters) {
    return this.repository.list(filters);
  }

  // Public numbers for the home page.
  stats() {
    return this.repository.stats();
  }

  // Regions with shipping fee and bean count, for the home page.
  regionSummary() {
    return this.repository.regionSummary();
  }

  // Beans a visitor can buy: not retired (still has regions).
  // filters: q, origin, roast, type, organic (all optional)
  forSale(filters = {}) {
    return this.repository.list(filters).filter((b) => !b.isRetired);
  }

  // One coffee for its own page, or undefined when it does not exist or is retired.
  findForSale(id) {
    const bean = this.repository.findById(id);
    return bean && !bean.isRetired ? bean : undefined;
  }

  // Other coffees to suggest: same roast level first, then same origin. Never the coffee itself.
  related(bean, limit = 3) {
    const others = this.forSale().filter((b) => b.beanID !== bean.beanID);
    const score = (b) => (bean.roastLevel && b.roastLevel === bean.roastLevel ? 2 : 0) + (b.originCountry === bean.originCountry ? 1 : 0);
    return others.sort((a, b) => score(b) - score(a) || a.beanName.localeCompare(b.beanName)).slice(0, limit);
  }

  // Filter choices for the catalogue page.
  originList() {
    return [...new Set(this.forSale().map((b) => b.originCountry))].sort();
  }

  find(id) {
    return this.repository.findById(id);
  }

  regionIdsFor(id) {
    return this.repository.regionIdsFor(id);
  }

  regionError(data) {
    const known = new Set(listRegions().map((r) => r.regionID));
    return data.regionIDs.every((id) => known.has(id)) ? "" : "Please choose only the listed regions.";
  }

  // Returns an error message, or "" when the data can be saved.
  // `bean` is the bean being edited (so it does not clash with itself).
  check(data, bean = null) {
    let error = validateBean(data) || this.regionError(data);
    if (!error) {
      const clash = this.repository.findByNameAndOrigin(data.beanName, data.originCountry);
      if (clash && (!bean || clash.beanID !== bean.beanID)) {
        error = "A bean with that name and origin already exists.";
      }
    }
    return error;
  }

  // Add. Returns { error } or { beanID }.
  create(data) {
    const error = this.check(data);
    return error ? { error } : { beanID: this.repository.create(data) };
  }

  // Edit. Returns { error } or {}.
  update(bean, data) {
    const error = this.check(data, bean);
    if (error) return { error };
    this.repository.update(bean.beanID, data);
    return {};
  }

  // Beans on past orders are retired, never deleted.
  // Returns "deleted", "retired", or null if there is no such bean.
  remove(id) {
    if (!id || !this.repository.findById(id)) return null;
    if (this.repository.hasOrders(id)) {
      this.repository.retire(id);
      return "retired";
    }
    this.repository.delete(id);
    return "deleted";
  }
}
