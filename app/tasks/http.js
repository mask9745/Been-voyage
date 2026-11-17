// 303 redirect, optionally with extra headers (e.g. Set-Cookie).
export function redirect(location, extraHeaders = {}) {
  const headers = new Headers(extraHeaders);
  headers.set("Location", location);
  return new Response(null, { status: 303, headers });
}
