// PRESENTATION LAYER (controller) - POST only: deletes the session and clears the cookie.
import { deleteSession } from "../tasks/sessions.js";
import { redirect } from "../tasks/http.js";
import { getCookie, clearSessionCookie } from "../tasks/cookies.js";

export default function logoutController(request) {
  if (request.method === "POST") {
    deleteSession(getCookie(request, "session"));
  }
  return redirect("/", { "Set-Cookie": clearSessionCookie(request) });
}
