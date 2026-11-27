// MIGRATION 1 - baseline. Marks the database as it was before the premium upgrade
// (customers, regions, beans, orders, order lines, users, views and triggers).
// It changes nothing; it only gives the migration history a starting point.
export default {
  version: 1,
  name: "baseline",
  up(_db) {},
};
