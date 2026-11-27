// MIDDLE LAYER - splits a long list into pages. page comes from the address (?page=2) and is
// always made safe: text, zero, negative or too large numbers fall back to a real page.
export function paginate(items, rawPage, perPage = 10) {
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  const number = Number.parseInt(String(rawPage ?? "1"), 10);
  const page = Number.isInteger(number) ? Math.min(Math.max(number, 1), pages) : 1;
  return {
    items: items.slice((page - 1) * perPage, page * perPage),
    page, pages, total: items.length, perPage,
    from: items.length ? (page - 1) * perPage + 1 : 0,
    to: Math.min(page * perPage, items.length),
  };
}
