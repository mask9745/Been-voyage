// PRESENTATION LAYER (controller) - friendly 404 page for unknown URLs.
import render from "../render.js";
import { getCurrentUser } from "../tasks/auth.js";

export default function notFoundController(request) {
  const user = request ? getCurrentUser(request) : null;
  return render(
    () => `<h1>404 - Page Not Found</h1><p><a href="/">Go back to home</a></p>`,
    { title: "Page Not Found", status: 404, user },
  );
}
