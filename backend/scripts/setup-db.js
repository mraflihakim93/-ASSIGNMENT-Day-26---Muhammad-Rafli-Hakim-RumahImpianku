import "dotenv/config";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { serverPool, pool } from "../src/db.js";

const here = dirname(fileURLToPath(import.meta.url));
const dbDir = join(here, "..", "database");

// Pecah isi file SQL menjadi pernyataan tunggal (abaikan komentar `--`).
function splitStatements(sql) {
  return sql
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("--"))
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
}

async function runSqlFile(conn, file) {
  const sql = readFileSync(join(dbDir, file), "utf8");
  const statements = splitStatements(sql);
  for (const statement of statements) {
    await conn.query(statement);
  }
  console.log(`[DB] ${file} dimuat (${statements.length} statement).`);
}

async function main() {
  const conn = await serverPool.getConnection();
  try {
    await runSqlFile(conn, "schema.sql");
    await runSqlFile(conn, "seed.sql");
    const [rows] = await conn.query("SELECT COUNT(*) AS total FROM rumahimpian.products");
    console.log(`[DB] Selesai. Total produk: ${rows[0].total}`);
  } finally {
    conn.release();
    await serverPool.end();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("[DB] Setup gagal:", err.message);
  process.exit(1);
});
