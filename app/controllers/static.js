// PRESENTATION LAYER (controller) - serves files from /assets (CSS and the logo).
import { serveDir } from "@std/http";

export default function staticController(request) {
  return serveDir(request);
}
