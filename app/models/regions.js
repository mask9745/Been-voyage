import { query, queryOne } from "../db.js";

export async function listRegions() {
  return await query("SELECT * FROM tblRegion ORDER BY regionName");
}

export async function findRegionById(id) {
  return await queryOne("SELECT * FROM tblRegion WHERE regionID = ?", [id]);
}
