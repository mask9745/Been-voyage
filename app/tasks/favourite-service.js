// MIDDLE LAYER - CLASS: FavouriteService. The rules for a customer's favourite coffees.
import { FavouriteRepository } from "../models/favourites.js";
import { BeanRepository } from "../models/beans.js";

export class FavouriteService {
  constructor(favourites = new FavouriteRepository(), beans = new BeanRepository()) {
    this.favourites = favourites;
    this.beans = beans;
  }

  // The saved coffees that are still for sale.
  list(customerID) {
    return this.favourites.beanIds(customerID)
      .map((id) => this.beans.findById(id))
      .filter((bean) => bean && !bean.isRetired);
  }

  isFavourite(customerID, beanID) {
    return this.favourites.has(customerID, beanID);
  }

  // Saves the coffee if it is not saved, removes it if it is. Only coffees on sale can be saved.
  toggle(customerID, beanID) {
    if (this.favourites.has(customerID, beanID)) {
      this.favourites.remove(customerID, beanID);
      return { saved: false };
    }
    const bean = this.beans.findById(beanID);
    if (!bean || bean.isRetired) return { error: "That coffee is not available." };
    this.favourites.add(customerID, beanID);
    return { saved: true };
  }
}
