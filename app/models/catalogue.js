import { query, queryOne } from "../db.js";

// Public, read-only view of the beans for the shop pages.
// Pass a regionID to list only the beans sold in that region.
export async function listCatalogue(regionID = null) {
  return await query(`
    SELECT b.beanID, b.beanName, b.originCountry, b.pricePer250g,
           b.stockQuantity, b.harvestDate, b.isOrganic,
           (SELECT LISTAGG(r.regionName, ', ') WITHIN GROUP (ORDER BY r.regionName)
              FROM tblBeanRegion br JOIN tblRegion r ON r.regionID = br.regionID
             WHERE br.beanID = b.beanID) AS regions
      FROM tblCoffeeBean b
     WHERE ? IS NULL
        OR EXISTS (SELECT 1 FROM tblBeanRegion br WHERE br.beanID = b.beanID AND br.regionID = ?)
     ORDER BY b.beanName
  `, [regionID, regionID]);
}

export async function catalogueStats() {
  return await queryOne(`
    SELECT (SELECT COUNT(*) FROM tblCoffeeBean) AS beans,
           (SELECT COUNT(DISTINCT originCountry) FROM tblCoffeeBean) AS origins,
           (SELECT COUNT(*) FROM tblRegion) AS regions
      FROM dual
  `);
}
