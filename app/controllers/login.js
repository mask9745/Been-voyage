import render from "../render.js";
import loginView from "../views/login.js";
import { findUserByUsername } from "../models/users.js";
import { findCustomerById } from "../models/customers.js";
import { verifyPassword } from "../tasks/password.js";
import { createSession } from "../tasks/sessions.js";
import { redirect } from "../tasks/http.js";

const homes = { admin: "/admin", stock: "/stock", customer: "/profile" };

export default async function loginController(request) {
  if (request.method === "POST") {
    const form = await request.formData();
    const username = String(form.get("username") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");

    const user = await findUserByUsername(username);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return render(() => loginView("Incorrect email, username or password."), {
        title: "Log in",
        status: 401,
      });
    }

    // Closed customer accounts cannot log in.
    if (user.role === "customer") {
      const customer = await findCustomerById(user.customerID);
      if (!customer || !customer.isActive) {
        return render(() => loginView("This account is closed. Contact Bean Voyage if you need it reopened."), {
          title: "Log in",
          status: 403,
        });
      }
    }

    const sessionId = createSession(user.userID);
    return redirect(homes[user.role] || "/", {
      "Set-Cookie": `session=${sessionId}; Path=/; HttpOnly; SameSite=Lax`,
    });
  }

  return render(() => loginView(), { title: "Log in" });
}
