// MIDDLE LAYER - CLASS: CartService. The rules for the shopping cart.
// The cart only remembers coffee and quantity. Prices, stock and shipping are always read from the
// database, so nothing the browser sends can change what a customer pays.
// Checkout hands the cart to OrderService, so there is one ordering system, not two.
import { CartRepository } from "../models/carts.js";
import { BeanRepository } from "../models/beans.js";
import { findRegionById } from "../models/regions.js";
import { OrderService, MAX_PER_BEAN } from "./order-service.js";

const money = (n) => Math.round(n * 100) / 100;

export class CartService {
  constructor(carts = new CartRepository(), beans = new BeanRepository(), orders = new OrderService()) {
    this.carts = carts;
    this.beans = beans;
    this.orders = orders;
  }

  bagCount(customerID) {
    return this.carts.bagCount(customerID);
  }

  // Everything the cart page needs: each line with live price and stock, and the totals.
  view(customer) {
    const lines = this.carts.lines(customer.customerID).map(({ beanID, quantity }) => {
      const bean = this.beans.findById(beanID);
      let problem = "";
      if (!bean || bean.isRetired) problem = "This coffee is no longer available. Please remove it.";
      else if (quantity > bean.stockQuantity) {
        problem = bean.stockQuantity === 0 ? "Out of stock right now." : `Only ${bean.stockQuantity} left in stock. Please lower the quantity.`;
      }
      return { bean, beanID, quantity, lineTotal: bean ? money(bean.pricePer250g * quantity) : 0, problem };
    });
    const itemsTotal = money(lines.reduce((sum, l) => sum + l.lineTotal, 0));
    const region = findRegionById(customer.regionID);
    const shippingFee = lines.length && region ? region.shippingFee : 0;
    return {
      lines, itemsTotal, shippingFee, total: money(itemsTotal + shippingFee),
      regionName: customer.regionName, bags: lines.reduce((n, l) => n + l.quantity, 0),
      problem: (lines.find((l) => l.problem) || {}).problem || "",
    };
  }

  // Checks one coffee and a wanted total quantity. Returns an error message or "".
  limitError(bean, total) {
    if (!bean || bean.isRetired) return "That coffee is no longer available.";
    if (total > MAX_PER_BEAN) return `You can have at most ${MAX_PER_BEAN} bags of ${bean.beanName} in one order.`;
    if (total > bean.stockQuantity) return `Sorry, only ${bean.stockQuantity} of ${bean.beanName} in stock.`;
    return "";
  }

  // Adds bags to the cart. wanted = [{ beanID, quantity }]; quantity 0 or empty means "not wanted".
  // Nothing is saved unless every coffee passes.
  add(customer, wanted) {
    if (!customer.isActive) return { error: "This account is closed, so it cannot place orders." };
    const changes = [];
    for (const w of wanted) {
      if (!w.quantity) continue;
      if (!Number.isInteger(w.quantity) || w.quantity < 1 || w.quantity > MAX_PER_BEAN) {
        return { error: `Choose a whole number from 1 to ${MAX_PER_BEAN} for each coffee.` };
      }
      const bean = this.beans.findById(w.beanID);
      const error = this.limitError(bean, this.carts.quantityOf(customer.customerID, w.beanID) + w.quantity);
      if (error) return { error };
      changes.push({ beanID: bean.beanID, total: this.carts.quantityOf(customer.customerID, bean.beanID) + w.quantity });
    }
    if (!changes.length) return { error: "Choose at least one coffee to add to your cart." };
    for (const c of changes) this.carts.setQuantity(customer.customerID, c.beanID, c.total);
    return {};
  }

  // Changes the number of bags for a coffee that is already in the cart. 0 removes it.
  update(customer, beanID, quantity) {
    if (this.carts.quantityOf(customer.customerID, beanID) === 0) return { error: "That coffee is not in your cart." };
    if (quantity === 0) {
      this.carts.remove(customer.customerID, beanID);
      return {};
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_PER_BEAN) {
      return { error: `Choose a whole number from 1 to ${MAX_PER_BEAN}.` };
    }
    const error = this.limitError(this.beans.findById(beanID), quantity);
    if (error) return { error };
    this.carts.setQuantity(customer.customerID, beanID, quantity);
    return {};
  }

  remove(customer, beanID) {
    this.carts.remove(customer.customerID, beanID);
    return {};
  }

  // Sends the cart as an order request. OrderService re-checks everything with current prices and stock,
  // and empties the cart inside the same database transaction, so either both happen or neither does.
  checkout(customer) {
    const cart = this.view(customer);
    if (!cart.lines.length) return { error: "Your cart is empty." };
    if (cart.problem) return { error: cart.problem };
    const wanted = cart.lines.map((l) => ({ beanID: l.beanID, quantity: l.quantity }));
    return this.orders.request(customer, wanted, () => this.carts.clear(customer.customerID));
  }
}
