// PRESENTATION LAYER (controller) - the customer's shopping cart.
// /cart            show the cart            /cart/add      add bags (from the shop or a product page)
// /cart/update     change the quantity      /cart/remove   take a coffee out
// /cart/checkout   GET: review delivery and total, POST: send the order request
import render from "../render.js";
import { ownCustomer } from "./own-customer.js";
import { showShop } from "./shop.js";
import { renderProduct } from "./coffee.js";
import { redirect } from "../tasks/http.js";
import { CartService } from "../tasks/cart-service.js";
import { cartView, checkoutView } from "../views/cart.js";

const cartService = new CartService();
const notices = {
  added: "Added to your cart.",
  updated: "Your cart has been updated.",
  removed: "Removed from your cart.",
};

function showCart(own, { error = "", notice = "", status = 200 } = {}) {
  return render(
    () => cartView({ cart: cartService.view(own.customer), error, notice }),
    { title: "Your cart - Bean Voyage", status, user: own.user },
  );
}

export function cartController(request) {
  const own = ownCustomer(request);
  if (own.response) return own.response;
  const params = new URL(request.url).searchParams;
  return showCart(own, { notice: notices[params.get("notice")] || "", error: "" });
}

// Reads qty_<beanID> boxes (the shop sends many) or a single beanID + quantity (a product page).
export async function cartAddController(request) {
  const own = ownCustomer(request);
  if (own.response) return own.response;
  if (request.method !== "POST") return redirect("/cart");

  const form = await request.formData();
  const wanted = [];
  const quantities = {};
  for (const [key, value] of form.entries()) {
    const match = key.match(/^qty_(\d+)$/);
    if (!match) continue;
    const text = String(value).trim();
    quantities[match[1]] = text;
    wanted.push({ beanID: Number(match[1]), quantity: text === "" ? 0 : Number(text) });
  }
  const single = Number(form.get("beanID"));
  if (single) wanted.push({ beanID: single, quantity: Number(String(form.get("quantity") || "1").trim()) });

  const result = cartService.add(own.customer, wanted);
  if (result.error) {
    if (single) return renderProduct(request, single, { error: result.error, status: 400 });
    return showShop(own, { error: result.error, quantities, status: 400, show: String(form.get("show") || "mine") });
  }
  return redirect("/cart?notice=added");
}

export async function cartUpdateController(request) {
  const own = ownCustomer(request);
  if (own.response) return own.response;
  if (request.method !== "POST") return redirect("/cart");

  const form = await request.formData();
  const text = String(form.get("quantity") ?? "").trim();
  const result = cartService.update(own.customer, Number(form.get("beanID")), text === "" ? NaN : Number(text));
  if (result.error) return showCart(own, { error: result.error, status: 400 });
  return redirect("/cart?notice=updated");
}

export async function cartRemoveController(request) {
  const own = ownCustomer(request);
  if (own.response) return own.response;
  if (request.method !== "POST") return redirect("/cart");

  const form = await request.formData();
  cartService.remove(own.customer, Number(form.get("beanID")));
  return redirect("/cart?notice=removed");
}

export async function cartCheckoutController(request) {
  const own = ownCustomer(request);
  if (own.response) return own.response;

  if (request.method === "POST") {
    const result = cartService.checkout(own.customer);
    if (result.error) {
      return render(
        () => checkoutView({ cart: cartService.view(own.customer), customer: own.customer, error: result.error }),
        { title: "Review your order - Bean Voyage", status: 400, user: own.user },
      );
    }
    return redirect("/profile?notice=sent");
  }

  const cart = cartService.view(own.customer);
  if (!cart.lines.length) return redirect("/cart");
  return render(
    () => checkoutView({ cart, customer: own.customer, error: cart.problem }),
    { title: "Review your order - Bean Voyage", user: own.user },
  );
}
