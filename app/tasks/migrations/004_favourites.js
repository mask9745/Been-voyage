// MIGRATION 4 - favourite coffees.
// A customer can save coffees to a favourites list (tblFavourite). One row per customer and coffee.
export default {
  version: 4,
  name: "favourites",
  up(db) {
    db.exec(`
      CREATE TABLE tblFavourite (
        favouriteID INTEGER PRIMARY KEY AUTOINCREMENT,
        customerID INTEGER NOT NULL,
        beanID INTEGER NOT NULL,
        createdAt TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (customerID, beanID),
        FOREIGN KEY (customerID) REFERENCES tblCustomer(customerID),
        FOREIGN KEY (beanID) REFERENCES tblCoffeeBean(beanID)
      );
    `);
  },
};
