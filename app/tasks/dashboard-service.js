// MIDDLE LAYER - CLASS: DashboardService. Gathers what the customer dashboard shows:
// order counts, money spent, tracking steps for each order and the reorder rule.
import { OrderRepository } from "../models/orders.js";
import { BeanRepository } from "../models/beans.js";
import { CartRepository } from "../models/carts.js";
import { FavouriteService } from "./favourite-service.js";
import { MAX_PER_BEAN } from "./order-service.js";

// The journey of a normal order. Rejected and Cancelled orders stop the journey.
export const TRACK_STEPS = ["Requested", "Confirmed", "Processing", "Dispatched", "Delivered"];
const money = (n) => Math.round(n * 100) / 100;

// Which steps are done for a status. Returns [{ label, state }] where state is done | current | todo,
// or null when the order ended (Rejected / Cancelled).
export function trackingFor(status) {
  if (status === "Rejected" || status === "Cancelled") return null;
  const at = status === "Placed" ? 1 : TRACK_STEPS.indexOf(status);
  return TRACK_STEPS.map((label, i) => ({
    label,
    state: i < at ? "done" : i === at ? (status === "Delivered" ? "done" : "current") : "todo",
  }));
}

export class DashboardService {
  constructor(orders = new OrderRepository(), beans = new BeanRepository(),
              carts = new CartRepository(), favourites = new FavouriteService()) {
    this.orders = orders;
    this.beans = beans;
    this.carts = carts;
    this.favourites = favourites;
  }

  view(customer) {
    const all = this.orders.listForCustomer(customer.customerID);
    const counted = all.filter((o) => o.status !== "Rejected" && o.status !== "Cancelled");
    const open = all.filter((o) => ["Requested", "Confirmed", "Processing", "Dispatched", "Placed"].includes(o.status));
    const withSteps = (o) => ({ ...o, steps: trackingFor(o.status) });
    return {
      stats: {
        orders: all.length,
        open: open.length,
        spent: money(counted.reduce((sum, o) => sum + o.total, 0)),
        bags: this.carts.bagCount(customer.customerID),
      },
      open: open.map(withSteps),
      recent: all.slice(0, 5).map(withSteps),
      favourites: this.favourites.list(customer.customerID),
    };
  }

  // Puts the bags of an earlier order back into the cart. Coffees that are retired or out of stock are
  // skipped, and amounts are lowered to the stock and the per-order limit, with a clear message.
  reorder(customer, orderID) {
    if (!customer.isActive) return { error: "This account is closed, so it cannot place orders." };
    const order = this.orders.findById(orderID);
    if (!order || order.customerID !== customer.customerID) return { error: "Order not found." };

    let added = 0;
    const skipped = [];
    for (const line of this.orders.lines(orderID)) {
      const bean = this.beans.findById(line.beanID);
      if (!bean || bean.isRetired || bean.stockQuantity === 0) {
        skipped.push(bean ? bean.beanName : "a coffee that is no longer sold");
        continue;
      }
      const inCart = this.carts.quantityOf(customer.customerID, bean.beanID);
      const total = Math.min(inCart + line.quantity, MAX_PER_BEAN, bean.stockQuantity);
      if (total > inCart) {
        this.carts.setQuantity(customer.customerID, bean.beanID, total);
        added += total - inCart;
      }
      if (total < inCart + line.quantity) skipped.push(`${bean.beanName} (lowered to ${total})`);
    }
    if (!added && skipped.length) return { error: `Nothing could be added: ${skipped.join(", ")}.` };
    return { added, skipped };
  }
}
