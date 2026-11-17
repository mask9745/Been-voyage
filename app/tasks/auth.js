import render from "../render.js";
import { getUserIdFromSession } from "./sessions.js";
import { findUserById } from "../models/users.js";
import { redirect } from "./http.js";

export async function getCurrentUser(request) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader.match(/session=([^;]+)/);
  if (!match) return null;

  const userId = getUserIdFromSession(match[1]);
  if (!userId) return null;

  return await findUserById(userId);
}

// Each helper returns either { user } (carry on) or { response } (send this back).
export async function requireUser(request) {
  const user = await getCurrentUser(request);
  if (!user) return { response: redirect("/login") };
  return { user };
}

async function requireRole(request, role) {
  const check = await requireUser(request);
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
export async function requireAdmin(request) {
  return await requireRole(request, "admin");
}

export async function requireStock(request) {
  return await requireRole(request, "stock");
}
