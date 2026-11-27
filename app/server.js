// PRESENTATION LAYER - the router: maps each URL to its controller (like the StudentRecords lab).
import render from "./render.js";
import { csrfContext, newToken, isValidToken, tokensMatch, originAllowed } from "./tasks/csrf.js";
import { getCookie, csrfCookie } from "./tasks/cookies.js";
import staticController from "./controllers/static.js";
import homeController from "./controllers/home.js";
import notFoundController from "./controllers/notfound.js";
import coffeeController, { productController } from "./controllers/coffee.js";
import storyController from "./controllers/story.js";
import { shopController, orderCancelController } from "./controllers/shop.js";
import { cartController, cartAddController, cartUpdateController, cartRemoveController, cartCheckoutController } from "./controllers/cart.js";
import { accountController, passwordController } from "./controllers/account.js";
import { stockOrdersController, orderDecisionController, orderStatusController } from "./controllers/stock-orders.js";
import loginController from "./controllers/login.js";
import logoutController from "./controllers/logout.js";
import signupController from "./controllers/signup.js";
import { adminDashboardController, stockDashboardController } from "./controllers/dashboards.js";
import { originsController, originController, flavourController, brewingController } from "./controllers/discover.js";
import { dashboardController, reorderController, favouriteToggleController } from "./controllers/dashboard.js";
import { profileController, profileEditController, profileCloseController } from "./controllers/profile.js";
import {
  adminListController, customerCreateController, customerViewController,
  customerEditController, customerCloseController, customerPasswordController, customerAnonymiseController,
} from "./controllers/admin.js";
import { stockListController, beanCreateController, beanEditController, beanDeleteController } from "./controllers/stock.js";

const routes = {
  "/": homeController,
  "/coffee": coffeeController,
  "/coffee/view": productController,
  "/story": storyController,
  "/login": loginController,
  "/logout": logoutController,
  "/signup": signupController,
  "/origins": originsController,
  "/origins/view": originController,
  "/flavours": flavourController,
  "/brewing": brewingController,
  "/dashboard": dashboardController,
  "/orders/reorder": reorderController,
  "/favourites/toggle": favouriteToggleController,
  "/profile": profileController,
  "/profile/edit": profileEditController,
  "/profile/close": profileCloseController,
  "/account": accountController,
  "/account/password": passwordController,
  "/admin/dashboard": adminDashboardController,
  "/admin": adminListController,
  "/admin/customers/password": customerPasswordController,
  "/admin/customers/new": customerCreateController,
  "/admin/customers/view": customerViewController,
  "/admin/customers/edit": customerEditController,
  "/admin/customers/close": customerCloseController,
  "/admin/customers/anonymise": customerAnonymiseController,
  "/shop": shopController,
  "/cart": cartController,
  "/cart/add": cartAddController,
  "/cart/update": cartUpdateController,
  "/cart/remove": cartRemoveController,
  "/cart/checkout": cartCheckoutController,
  "/orders/cancel": orderCancelController,
  "/stock/dashboard": stockDashboardController,
  "/stock": stockListController,
  "/stock/orders": stockOrdersController,
  "/stock/orders/confirm": orderDecisionController("confirm"),
  "/stock/orders/reject": orderDecisionController("reject"),
  "/stock/orders/status": orderStatusController,
  "/stock/beans/new": beanCreateController,
  "/stock/beans/edit": beanEditController,
  "/stock/beans/delete": beanDeleteController,
};

// Headers added to every page. The content policy only allows our own files, the Google font files,
// and inline styles (the bar charts and SVG art use them). Nothing else can run or be loaded.
const SECURITY_HEADERS = {
  "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "same-origin",
};

function finish(response, request, newToken) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
  if (newToken) headers.append("Set-Cookie", csrfCookie(newToken, request));
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export default async function server(request) {
  const url = new URL(request.url);
  console.log(request.method, url.pathname);

  if (url.pathname.startsWith("/assets")) {
    return finish(await staticController(request), request, null);
  }

  // The visitor's CSRF token: reuse the cookie if it looks right, otherwise make a new one.
  const cookieToken = getCookie(request, "csrf");
  const token = isValidToken(cookieToken) ? cookieToken : newToken();
  const isNew = token !== cookieToken;

  return await csrfContext.run({ token }, async () => {
    if (request.method === "POST") {
      let sent = "";
      try {
        sent = String((await request.clone().formData()).get("csrf") || "");
      } catch { /* not a form: stays empty and is refused below */ }
      if (!originAllowed(request) || !tokensMatch(sent, cookieToken)) {
        const refused = render(
          () => `<h1>Please try again</h1><p>This form could not be checked, so nothing was changed. Go back, reload the page and send the form again.</p><p><a href="/">Home</a></p>`,
          { title: "Form not accepted", status: 403 },
        );
        return finish(refused, request, isNew ? token : null);
      }
    }
    const controller = routes[url.pathname];
    const response = await (controller ? controller(request) : notFoundController(request));
    return finish(response, request, isNew ? token : null);
  });
}
