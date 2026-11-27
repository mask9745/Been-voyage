// DATA LAYER task - makes a safe copy of the database in the backup folder: deno task db:backup
// "VACUUM INTO" writes a clean, consistent copy even while the site is running.
// The 10 newest backups are kept; older ones are removed so the folder does not fill up.
import { db } from "../db.js";

export const KEEP = 10;

export function makeBackup(folder = "backup", now = new Date()) {
  Deno.mkdirSync(folder, { recursive: true });
  const stamp = now.toISOString().slice(0, 19).replace("T", "_").replaceAll(":", "-");
  const file = `${folder}/beanVoyageDB_${stamp}.db`;
  db.exec(`VACUUM INTO '${file.replaceAll("'", "''")}'`);

  const old = [...Deno.readDirSync(folder)]
    .filter((e) => e.isFile && /^beanVoyageDB_.*\.db$/.test(e.name))
    .map((e) => e.name).sort().reverse().slice(KEEP);
  for (const name of old) Deno.removeSync(`${folder}/${name}`);
  return file;
}

if (import.meta.main) {
  console.log(`Backup saved: ${makeBackup()}`);
  console.log("To restore: stop the site, then copy a backup file over beanVoyageDB.db.");
}
