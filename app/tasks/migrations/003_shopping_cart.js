// MIGRATION 3 - persistent shopping cart.
// A customer has one cart (tblCart) holding one line per coffee (tblCartLine). The cart lives in the
// database, not the browser, so it survives logging out and server restarts. It stores only the coffee
// and the number of bags: prices are always read from tblCoffeeBean, never saved in the cart.
export default {
  version: 3,
  name: "shopping_cart",
  up(db) {
    db.exec(`
      CREATE TABLE tblCart (
        cartID INTEGER PRIMARY KEY AUTOINCREMENT,
        customerID INTEGER NOT NULL UNIQUE,
        updatedAt TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (customerID) REFERENCES tblCustomer(customerID)
      );
      CREATE TABLE tblCartLine (
        cartLineID INTEGER PRIMARY KEY AUTOINCREMENT,
        cartID INTEGER NOT NULL,
        beanID INTEGER NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
        UNIQUE (cartID, beanID),
        FOREIGN KEY (cartID) REFERENCES tblCart(cartID) ON DELETE CASCADE,
        FOREIGN KEY (beanID) REFERENCES tblCoffeeBean(beanID)
      );
    `);
  },
};
