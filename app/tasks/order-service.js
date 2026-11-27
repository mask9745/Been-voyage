// MIDDLE LAYER - CLASS: OrderService. The rules for order requests:
// a customer asks for beans (from their own region or any other); stock management confirms or rejects;
// the customer can cancel while the order is still a request.
import { OrderRepository } from "../models/orders.js";
import { BeanRepository } from "../models/beans.js";

// Which statuses stock management may move an order to next.
export const NEXT_STATUS = {
  Placed: ["Processing", "Dispatched", "Delivered"],
  Confirmed: ["Processing", "Dispatched", "Delivered"],
  Processing: ["Dispatched", "Delivered"],
  Dispatched: ["Delivered"],
};

export const MAX_PER_BEAN = 20; // most bags of one bean in a single request

export class OrderService {
  constructor(orders = new OrderRepository(), beans = new BeanRepository()) {
    this.orders = orders;
    this.beans = beans;
  }

  forCustomer(customerID) { return this.orders.listForCustomer(customerID); }
  forStock(status = "") {
    const all = this.orders.listForStock();
    return status ? all.filter((o) => o.status === status) : all;
  }
  pendingCount() { return this.orders.countByStatus("Requested"); }

  // Beans a customer can pick. regionID null = every region; otherwise only beans sold there.
  shopFor(regionID = null) {
    return this.beans.list({ regionID }).filter((b) => !b.isRetired);
  }

  // Customer asks for an order. wanted = [{ beanID, quantity }, ...] (quantity 0 means "not wanted").
  // onCreated (optional) runs in the same database transaction as the order (used by the cart).
  request(customer, wanted, onCreated = null) {
    if (!customer.isActive) return { error: "This account is closed, so it cannot place orders." };

    const items = [];
    for (const w of wanted) {
      if (!w.quantity) continue;
      if (!Number.isInteger(w.quantity) || w.quantity < 1 || w.quantity > MAX_PER_BEAN) {
        return { error: `Choose a whole number from 1 to ${MAX_PER_BEAN} for each bean.` };
      }
      const bean = this.beans.findById(w.beanID);
      if (!bean || bean.isRetired) return { error: "One of those beans is no longer available." };
      if (w.quantity > bean.stockQuantity) {
        return { error: `Sorry, only ${bean.stockQuantity} of ${bean.beanName} in stock.` };
      }
      items.push({ beanID: bean.beanID, quantity: w.quantity, unitPrice: bean.pricePer250g });
    }
    if (!items.length) return { error: "Choose at least one bean before you send your request." };

    return { orderID: this.orders.createRequest(customer.customerID, items, onCreated) };
  }

  // Customer cancels their own request (only while it is still Requested).
  cancel(orderID, customerID) {
    const order = this.orders.findById(orderID);
    if (!order || order.customerID !== customerID) return { error: "Order not found." };
    if (order.status !== "Requested") return { error: "Only a request that is still waiting can be cancelled." };
    this.orders.setStatus(orderID, "Cancelled");
    return {};
  }

  // Stock management confirms: re-checks stock, then reduces it.
  confirm(orderID) {
    const order = this.orders.findById(orderID);
    if (!order) return { error: "Order not found." };
    if (order.status !== "Requested") return { error: "That order is not waiting for a decision." };

    const lines = this.orders.lines(orderID);
    for (const line of lines) {
      const bean = this.beans.findById(line.beanID);
      if (!bean || bean.stockQuantity < line.quantity) {
        return { error: `Not enough stock of ${bean ? bean.beanName : "a bean"} to confirm order ${orderID}.` };
      }
    }
    this.orders.confirm(orderID, lines);
    return {};
  }

  // Stock management moves an order along: Processing -> Dispatched -> Delivered.
  // Requested orders must be confirmed or rejected first; Rejected, Cancelled and Delivered are final.
  updateStatus(orderID, status) {
    const order = this.orders.findById(orderID);
    if (!order) return { error: "Order not found." };
    const allowed = NEXT_STATUS[order.status] || [];
    if (!allowed.includes(status)) return { error: `An order that is ${order.status} cannot be changed to ${status}.` };
    this.orders.setStatus(orderID, status);
    return {};
  }

  // Stock management rejects a request.
  reject(orderID) {
    const order = this.orders.findById(orderID);
    if (!order) return { error: "Order not found." };
    if (order.status !== "Requested") return { error: "That order is not waiting for a decision." };
    this.orders.setStatus(orderID, "Rejected");
    return {};
  }
}
