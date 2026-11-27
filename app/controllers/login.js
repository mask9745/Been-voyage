// PRESENTATION LAYER (controller) - login page. Checks the password, blocks closed accounts,
// starts a session and sends each role to its own area (customer, admin or stock).
import render from "../render.js";
import loginView from "../views/login.js";
import { findUserByUsername } from "../models/users.js";
import { CustomerService } from "../tasks/customer-service.js";
import { verifyPassword } from "../tasks/password.js";
import { createSession } from "../tasks/sessions.js";
import { sessionCookie } from "../tasks/cookies.js";
import { isBlocked, recordFailure, reset } from "../tasks/login-throttle.js";
import { redirect } from "../tasks/http.js";
import { getCurrentUser } from "../tasks/auth.js";

const customerService = new CustomerService();
const homes = { admin: "/admin/dashboard", stock: "/stock/dashboard", customer: "/dashboard" };

export default async function loginController(request) {
  if (request.method === "POST") {
    const form = await request.formData();
    const username = String(form.get("username") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");

    if (isBlocked(username)) {
      return render(() => loginView("Too many wrong passwords. Please wait 10 minutes and try again."), {
        title: "Log in",
        status: 429,
      });
    }

    const user = findUserByUsername(username);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      recordFailure(username);
      return render(() => loginView("Incorrect email, username or password."), {
        title: "Log in",
        status: 401,
      });
    }

    // Closed customer accounts cannot log in.
    if (user.role === "customer") {
      const customer = customerService.find(user.customerID);
      if (!customer || !customer.isActive) {
        return render(() => loginView("This account is closed. Contact Bean Voyage if you need it reopened."), {
          title: "Log in",
          status: 403,
        });
      }
    }

    reset(username);
    const sessionId = createSession(user.userID);
    return redirect(homes[user.role] || "/", { "Set-Cookie": sessionCookie(sessionId, request) });
  }

  const current = getCurrentUser(request);
  if (current) return redirect(homes[current.role] || "/");
  return render(() => loginView(), { title: "Log in" });
}
