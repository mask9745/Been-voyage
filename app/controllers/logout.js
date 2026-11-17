import { deleteSession } from "../tasks/sessions.js";
import { redirect } from "../tasks/http.js";

export default function logoutController(request) {
  if (request.method === "POST") {
    const cookieHeader = request.headers.get("Cookie") || "";
    const match = cookieHeader.match(/session=([^;]+)/);
    if (match) {
      deleteSession(match[1]);
    }
  }
  return redirect("/", { "Set-Cookie": "session=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax" });
}
