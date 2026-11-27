// MIDDLE LAYER - who is logged in, and role guards (customer / admin / stock) for controllers.
import render from "../render.js";
import { getUserIdFromSession } from "./sessions.js";
import { findUserById } from "../models/users.js";
import { redirect } from "./http.js";
import { getCookie } from "./cookies.js";

export function getCurrentUser(request) {
  const userId = getUserIdFromSession(getCookie(request, "session"));
  if (!userId) return null;

  return findUserById(userId);
}

// Each helper returns either { user } (carry on) or { response } (send this back).
export function requireUser(request) {
  const user = getCurrentUser(request);
  if (!user) return { response: redirect("/login") };
  return { user };
}

function requireRole(request, role) {
  const check = requireUser(request);
  if (check.response) return check;

  if (check.user.role !== role) {
    return {
      response: render(
        () => `<h1>403 Forbidden</h1><p>You don't have access to this page.</p>`,
        { title: "Forbidden", status: 403, user: check.user },
      ),
    };
  }
  return check;
}

// "admin" = customer management (Dipsagar). "stock" = stock management (Aswin).
// Each area has its own account and password.
export function requireAdmin(request) {
  return requireRole(request, "admin");
}

export function requireStock(request) {
  return requireRole(request, "stock");
}
