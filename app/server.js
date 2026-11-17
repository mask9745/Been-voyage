import staticController from "./controllers/static.js";
import homeController from "./controllers/home.js";
import notFoundController from "./controllers/notfound.js";
import loginController from "./controllers/login.js";
import logoutController from "./controllers/logout.js";
import signupController from "./controllers/signup.js";
import { profileController, profileEditController, profileCloseController } from "./controllers/profile.js";
import {
  adminListController, customerCreateController, customerViewController,
  customerEditController, customerCloseController, customerAnonymiseController,
} from "./controllers/admin.js";
import stockController, {
  beanCreateController, beanEditController, beanDeleteController,
} from "./controllers/stock.js";
import { coffeeController, aboutController } from "./controllers/coffee.js";

const routes = {
  "/": homeController,
  "/coffee": coffeeController,
  "/about": aboutController,
  "/login": loginController,
  "/logout": logoutController,
  "/signup": signupController,
  "/profile": profileController,
  "/profile/edit": profileEditController,
  "/profile/close": profileCloseController,
  "/admin": adminListController,
  "/admin/customers/new": customerCreateController,
  "/admin/customers/view": customerViewController,
  "/admin/customers/edit": customerEditController,
  "/admin/customers/close": customerCloseController,
  "/admin/customers/anonymise": customerAnonymiseController,
  "/stock": stockController,
  "/stock/beans/new": beanCreateController,
  "/stock/beans/edit": beanEditController,
  "/stock/beans/delete": beanDeleteController,
};

export default async function server(request) {
  const url = new URL(request.url);
  console.log(request.method, url.pathname);

  if (url.pathname.startsWith("/assets")) {
    return staticController(request);
  }

  const controller = routes[url.pathname] || notFoundController;
  try {
    return await controller(request);
  } catch (error) {
    // Usually a database problem: Oracle not running, wrong password in config.properties, ...
    console.error(error);
    return new Response(
      "Something went wrong talking to the database. Check the terminal running the server for details.",
      { status: 500, headers: { "Content-Type": "text/plain; charset=UTF-8" } },
    );
  }
}
