import { execute, query, queryOne, transaction, outNumber } from "../db.js";

const regionList = `
  (SELECT LISTAGG(r.regionName, ', ') WITHIN GROUP (ORDER BY r.regionName)
     FROM tblBeanRegion br JOIN tblRegion r ON r.regionID = br.regionID
    WHERE br.beanID = b.beanID) AS regions`;

// List with optional find and filters. Every filter is optional.
//   q        text matched against bean name and origin country
//   regionID only beans sold in this region
//   organic  "yes" | "no"
//   level    "low" (under 15) | "out" (0) | "in" (15 or more)
export const LOW_STOCK = 15;

export async function listBeans({ q = "", regionID = null, organic = "", level = "" } = {}) {
  const where = [];
  const params = [];

  if (q) {
    // Oracle's LIKE is case-sensitive, so both sides are lower-cased.
    where.push("(LOWER(b.beanName) LIKE ? OR LOWER(b.originCountry) LIKE ?)");
    const like = `%${q.toLowerCase()}%`;
    params.push(like, like);
  }
  if (regionID) {
    where.push("EXISTS (SELECT 1 FROM tblBeanRegion br WHERE br.beanID = b.beanID AND br.regionID = ?)");
    params.push(regionID);
  }
  if (organic === "yes") where.push("b.isOrganic = 1");
  if (organic === "no") where.push("b.isOrganic = 0");
  if (level === "out") where.push("b.stockQuantity = 0");
  if (level === "low") where.push(`b.stockQuantity > 0 AND b.stockQuantity < ${LOW_STOCK}`);
  if (level === "in") where.push(`b.stockQuantity >= ${LOW_STOCK}`);

  return await query(`
    SELECT b.*, ${regionList}
      FROM tblCoffeeBean b
     ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY b.beanName
  `, params);
}

export async function findBeanById(id) {
  const bean = await queryOne(`SELECT b.*, ${regionList} FROM tblCoffeeBean b WHERE b.beanID = ?`, [id]);
  if (!bean) return null;
  bean.regionIDs = (await query("SELECT regionID FROM tblBeanRegion WHERE beanID = ?", [id]))
    .map((r) => r.regionID);
  return bean;
}

export async function findBeanByName(name) {
  return await queryOne("SELECT * FROM tblCoffeeBean WHERE LOWER(beanName) = LOWER(?)", [name]);
}

// How many order lines use this bean. Beans on an order cannot be deleted.
export async function countOrderLines(id) {
  return (await queryOne("SELECT COUNT(*) AS n FROM tblOrderLine WHERE beanID = ?", [id])).n;
}

async function setRegions(conn, beanID, regionIDs) {
  await execute("DELETE FROM tblBeanRegion WHERE beanID = ?", [beanID], conn);
  for (const regionID of regionIDs) {
    await execute("INSERT INTO tblBeanRegion (beanID, regionID) VALUES (?, ?)", [beanID, regionID], conn);
  }
}

export async function createBean(data) {
  return await transaction(async (conn) => {
    const result = await execute(`
      INSERT INTO tblCoffeeBean (beanName, originCountry, pricePer250g, stockQuantity, harvestDate, isOrganic)
      VALUES (:name, :country, :price, :stock, TO_DATE(:harvest, 'YYYY-MM-DD'), :organic)
      RETURNING beanID INTO :id
    `, {
      name: data.beanName, country: data.originCountry, price: data.pricePer250g,
      stock: data.stockQuantity, harvest: data.harvestDate, organic: data.isOrganic, id: outNumber(),
    }, conn);
    const id = result.outBinds.id[0];
    await setRegions(conn, id, data.regionIDs);
    return id;
  });
}

export async function updateBean(id, data) {
  await transaction(async (conn) => {
    await execute(`
      UPDATE tblCoffeeBean
         SET beanName = ?, originCountry = ?, pricePer250g = ?, stockQuantity = ?,
             harvestDate = TO_DATE(?, 'YYYY-MM-DD'), isOrganic = ?
       WHERE beanID = ?
    `, [data.beanName, data.originCountry, data.pricePer250g, data.stockQuantity, data.harvestDate, data.isOrganic, id], conn);
    await setRegions(conn, id, data.regionIDs);
  });
}

export async function deleteBean(id) {
  await transaction(async (conn) => {
    await execute("DELETE FROM tblBeanRegion WHERE beanID = ?", [id], conn);
    await execute("DELETE FROM tblCoffeeBean WHERE beanID = ?", [id], conn);
  });
}
