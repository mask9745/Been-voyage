// DATA LAYER - CLASS: BeanRepository. Every SQL statement for beans and bean-region links lives here.
import { db } from "../db.js";
import { Bean } from "./bean.js";

const baseSelect = `
  SELECT b.*, GROUP_CONCAT(r.regionName, ', ') AS regions
  FROM tblCoffeeBean b
  LEFT JOIN tblBeanRegion br ON br.beanID = b.beanID
  LEFT JOIN tblRegion r ON r.regionID = br.regionID
`;

// CLASS: BeanRepository (data layer). All SQL for tblCoffeeBean and tblBeanRegion
// lives here and every method hands back Bean objects.
export class BeanRepository {
  // List, find and filter: every filter is optional.
  list({ q = "", regionID = null, organic = "", stock = "", origin = "", roast = "", type = "" } = {}) {
    const where = [];
    const params = [];

    if (q) {
      where.push("(b.beanName LIKE ? OR b.originCountry LIKE ? OR b.tastingNotes LIKE ?)");
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    if (regionID) {
      where.push("EXISTS (SELECT 1 FROM tblBeanRegion x WHERE x.beanID = b.beanID AND x.regionID = ?)");
      params.push(regionID);
    }
    if (origin) { where.push("b.originCountry = ?"); params.push(origin); }
    if (roast) { where.push("b.roastLevel = ?"); params.push(roast); }
    if (type) { where.push("b.beanType = ?"); params.push(type); }
    if (organic === "yes") where.push("b.isOrganic = 1");
    if (organic === "no") where.push("b.isOrganic = 0");
    if (stock === "in") where.push("b.stockQuantity > 10");
    if (stock === "low") where.push("b.stockQuantity BETWEEN 1 AND 10");
    if (stock === "out") where.push("b.stockQuantity = 0");

    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    return db.prepare(`${baseSelect} ${clause} GROUP BY b.beanID ORDER BY b.beanName COLLATE NOCASE`)
      .all(...params)
      .map((row) => Bean.fromRow(row));
  }

  // Numbers for the home page: sellable beans, their origin countries, and regions served.
  stats() {
    const row = db.prepare(`
      SELECT COUNT(DISTINCT b.beanID) AS beans,
             COUNT(DISTINCT b.originCountry) AS origins,
             COUNT(DISTINCT br.regionID) AS regions
      FROM tblCoffeeBean b JOIN tblBeanRegion br ON br.beanID = b.beanID`).get();
    return { beans: row.beans, origins: row.origins, regions: row.regions };
  }

  // Per region: shipping fee and how many beans are sold there (home page).
  regionSummary() {
    return db.prepare(`
      SELECT r.regionID, r.regionName, r.shippingFee, COUNT(br.beanID) AS beans
      FROM tblRegion r LEFT JOIN tblBeanRegion br ON br.regionID = r.regionID
      GROUP BY r.regionID ORDER BY r.regionName`).all();
  }

  findById(id) {
    return Bean.fromRow(db.prepare(`${baseSelect} WHERE b.beanID = ? GROUP BY b.beanID`).get(id));
  }

  findByNameAndOrigin(beanName, originCountry) {
    return Bean.fromRow(
      db.prepare("SELECT * FROM tblCoffeeBean WHERE LOWER(beanName) = LOWER(?) AND LOWER(originCountry) = LOWER(?)")
        .get(beanName, originCountry),
    );
  }

  regionIdsFor(beanID) {
    return db.prepare("SELECT regionID FROM tblBeanRegion WHERE beanID = ?").all(beanID).map((r) => r.regionID);
  }

  saveRegions(beanID, regionIDs) {
    db.prepare("DELETE FROM tblBeanRegion WHERE beanID = ?").run(beanID);
    for (const regionID of regionIDs) {
      db.prepare("INSERT INTO tblBeanRegion (beanID, regionID) VALUES (?, ?)").run(beanID, regionID);
    }
  }

  // Add: the bean and its regions are saved together, or neither.
  create(data) {
    db.exec("BEGIN");
    try {
      db.prepare(`
        INSERT INTO tblCoffeeBean (beanName, originCountry, pricePer250g, stockQuantity, harvestDate, isOrganic,
                                   description, imagePath, beanType, roastLevel, tastingNotes, processingMethod)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(data.beanName, data.originCountry, data.pricePer250g, data.stockQuantity, data.harvestDate, data.isOrganic,
        data.description || null, data.imagePath || null, data.beanType || null, data.roastLevel || null,
        data.tastingNotes || null, data.processingMethod || null);
      const beanID = db.lastInsertRowId;
      this.saveRegions(beanID, data.regionIDs);
      db.exec("COMMIT");
      return beanID;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  update(id, data) {
    db.exec("BEGIN");
    try {
      db.prepare(`
        UPDATE tblCoffeeBean
        SET beanName = ?, originCountry = ?, pricePer250g = ?, stockQuantity = ?, harvestDate = ?, isOrganic = ?,
            description = ?, imagePath = ?, beanType = ?, roastLevel = ?, tastingNotes = ?, processingMethod = ?
        WHERE beanID = ?
      `).run(data.beanName, data.originCountry, data.pricePer250g, data.stockQuantity, data.harvestDate, data.isOrganic,
        data.description || null, data.imagePath || null, data.beanType || null, data.roastLevel || null,
        data.tastingNotes || null, data.processingMethod || null, id);
      this.saveRegions(id, data.regionIDs);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  hasOrders(id) {
    return Boolean(db.prepare("SELECT 1 FROM tblOrderLine WHERE beanID = ? LIMIT 1").get(id));
  }

  // A bean that was never ordered can be removed completely.
  delete(id) {
    db.exec("BEGIN");
    try {
      db.prepare("DELETE FROM tblCartLine WHERE beanID = ?").run(id);
      db.prepare("DELETE FROM tblFavourite WHERE beanID = ?").run(id);
      db.prepare("DELETE FROM tblBeanRegion WHERE beanID = ?").run(id);
      db.prepare("DELETE FROM tblCoffeeBean WHERE beanID = ?").run(id);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  // A bean on past orders is retired instead: stock 0 and no regions,
  // so nobody can buy it but old orders keep pointing at a real bean.
  retire(id) {
    db.exec("BEGIN");
    try {
      db.prepare("UPDATE tblCoffeeBean SET stockQuantity = 0 WHERE beanID = ?").run(id);
      db.prepare("DELETE FROM tblBeanRegion WHERE beanID = ?").run(id);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}
