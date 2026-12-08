import "dotenv/config";
import mysql from "mysql2/promise";

const config = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "rumahimpian",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

// Database online (mis. Aiven, PlanetScale, Railway) biasanya mewajibkan SSL.
// Aktifkan lewat DB_SSL=true; biarkan kosong untuk MySQL lokal.
if (process.env.DB_SSL === "true") {
  config.ssl = { rejectUnauthorized: false };
}

export const pool = mysql.createPool(config);

// Pool tanpa database, dipakai saat membuat DB + memuat schema.
export const serverPool = mysql.createPool({ ...config, database: undefined });

export async function testConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.query("SELECT 1");
  } finally {
    conn.release();
  }
}
