import { serveDir } from "@std/http";

export default function staticController(request) {
  return serveDir(request);
}
