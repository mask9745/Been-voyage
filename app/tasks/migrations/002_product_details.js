// MIGRATION 2 - product details for the premium catalogue.
// Adds optional columns to tblCoffeeBean. Nothing is dropped, so every existing bean keeps working;
// beans simply show these details once stock management fills them in.
export default {
  version: 2,
  name: "product_details",
  up(db) {
    for (const column of ["description", "imagePath", "beanType", "roastLevel", "tastingNotes", "processingMethod"]) {
      db.exec(`ALTER TABLE tblCoffeeBean ADD COLUMN ${column} TEXT`);
    }
  },
};
