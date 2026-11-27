// DATA LAYER - region lookups for drop-downs and region validation.
import { db } from "../db.js";

// All regions, A-Z.
export function listRegions() {
  return db.prepare("SELECT * FROM tblRegion ORDER BY regionName").all();
}

// One region, or undefined when the id does not exist.
export function findRegionById(id) {
  return db.prepare("SELECT * FROM tblRegion WHERE regionID = ?").get(id);
}
