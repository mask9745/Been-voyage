// DATA LAYER - CLASS: FavouriteRepository. Every SQL statement for favourite coffees lives here.
import { db } from "../db.js";

export class FavouriteRepository {
  // The beanIDs a customer has saved, newest first.
  beanIds(customerID) {
    return db.prepare("SELECT beanID FROM tblFavourite WHERE customerID = ? ORDER BY favouriteID DESC")
      .all(customerID).map((r) => r.beanID);
  }

  has(customerID, beanID) {
    return Boolean(db.prepare("SELECT 1 FROM tblFavourite WHERE customerID = ? AND beanID = ?").get(customerID, beanID));
  }

  add(customerID, beanID) {
    db.prepare("INSERT OR IGNORE INTO tblFavourite (customerID, beanID) VALUES (?, ?)").run(customerID, beanID);
  }

  remove(customerID, beanID) {
    db.prepare("DELETE FROM tblFavourite WHERE customerID = ? AND beanID = ?").run(customerID, beanID);
  }
}
