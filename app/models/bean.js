// CLASS: Bean (entity). One row of tblCoffeeBean, plus the regions it is sold in.
export class Bean {
  constructor({ beanID, beanName, originCountry, pricePer250g, stockQuantity, harvestDate,
    isOrganic, regions = null, description = "", imagePath = "", beanType = "", roastLevel = "",
    tastingNotes = "", processingMethod = "" }) {
    this.beanID = beanID;
    this.beanName = beanName;
    this.originCountry = originCountry;
    this.pricePer250g = Number(pricePer250g);
    this.stockQuantity = stockQuantity;
    this.harvestDate = harvestDate;
    this.isOrganic = Boolean(isOrganic);
    this.regions = regions || "";
    // Optional product details (migration 2). Empty text when stock management has not filled them in.
    this.description = description || "";
    this.imagePath = imagePath || "";
    this.beanType = beanType || "";
    this.roastLevel = roastLevel || "";
    this.tastingNotes = tastingNotes || "";
    this.processingMethod = processingMethod || "";
  }

  // A retired bean is on past orders, so it stays in the table with no stock and no regions.
  get isRetired() {
    return this.stockQuantity === 0 && this.regions === "";
  }

  get stockStatus() {
    if (this.stockQuantity === 0) return "out";
    return this.stockQuantity <= 10 ? "low" : "in";
  }

  // "Floral, citrus, honey" -> ["Floral", "citrus", "honey"]
  get tastingNoteList() {
    return this.tastingNotes.split(",").map((n) => n.trim()).filter(Boolean);
  }

  static fromRow(row) {
    return row ? new Bean(row) : undefined;
  }
}
