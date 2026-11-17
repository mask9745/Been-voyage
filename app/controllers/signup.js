import render from "../render.js";
import signupView from "../views/signup.js";
import { getCurrentUser } from "../tasks/auth.js";
import { parseCustomerForm, validateCustomer, validatePassword } from "../tasks/validate.js";
import { hashPassword } from "../tasks/password.js";
import { createSession } from "../tasks/sessions.js";
import { redirect } from "../tasks/http.js";
import { listRegions, findRegionById } from "../models/regions.js";
import { findCustomerByEmail, createCustomerAccount } from "../models/customers.js";
import { findUserByCustomerId } from "../models/users.js";

export default async function signupController(request) {
  const user = await getCurrentUser(request);
  if (user) return redirect("/profile");

  if (request.method === "POST") {
    const form = await request.formData();
    const data = parseCustomerForm(form);
    const password = String(form.get("password") || "");

    let error = validateCustomer(data);
    if (!error) error = validatePassword(password);
    if (!error && !(await findRegionById(data.regionID))) error = "Please choose one of the listed regions.";
    if (!error && (await findCustomerByEmail(data.email))) error = "That email is already registered. Try logging in.";

    if (error) {
      const regions = await listRegions();
      return render(() => signupView({ regions, data, error }), {
        title: "Sign up", status: 400,
      });
    }

    const customerID = await createCustomerAccount(await hashPassword(password), data);
    const newUser = await findUserByCustomerId(customerID);
    const sessionId = createSession(newUser.userID);
    return redirect("/profile", {
      "Set-Cookie": `session=${sessionId}; Path=/; HttpOnly; SameSite=Lax`,
    });
  }

  const regions = await listRegions();
  return render(() => signupView({ regions }), { title: "Sign up" });
}
