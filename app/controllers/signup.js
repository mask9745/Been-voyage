// PRESENTATION LAYER (controller) - customer self sign-up: reads the form, asks the
// CustomerService to validate and save, then logs the new customer in or re-shows the errors.
import render from "../render.js";
import signupView from "../views/signup.js";
import { getCurrentUser } from "../tasks/auth.js";
import { parseCustomerForm } from "../tasks/validate.js";
import { createSession } from "../tasks/sessions.js";
import { sessionCookie } from "../tasks/cookies.js";
import { redirect } from "../tasks/http.js";
import { listRegions } from "../models/regions.js";
import { findUserByCustomerId } from "../models/users.js";
import { CustomerService } from "../tasks/customer-service.js";

const customerService = new CustomerService();

export default async function signupController(request) {
  const user = getCurrentUser(request);
  if (user) return redirect("/profile");

  if (request.method === "POST") {
    const form = await request.formData();
    const data = parseCustomerForm(form);
    const password = String(form.get("password") || "");

    const result = await customerService.register(data, password, { selfService: true });
    if (result.error) {
      return render(() => signupView({ regions: listRegions(), data, error: result.error }), {
        title: "Sign up", status: 400,
      });
    }

    const newUser = findUserByCustomerId(result.customerID);
    const sessionId = createSession(newUser.userID);
    return redirect("/dashboard", { "Set-Cookie": sessionCookie(sessionId, request) });
  }

  return render(() => signupView({ regions: listRegions() }), { title: "Sign up" });
}
