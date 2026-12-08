import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /api/sellers — daftar penjual + statistik listing
router.get("/", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.image_url,
              COUNT(p.id) AS total_listings
       FROM users u
       LEFT JOIN products p ON p.seller_id = u.id AND p.status = 'published'
       WHERE u.role = 'Penjual'
       GROUP BY u.id
       ORDER BY u.id ASC`
    );
    const data = rows.map((row) => ({
      id: row.id,
      name: row.name,
      firstName: String(row.name || "").split(" ")[0] || "",
      lastName: String(row.name || "").split(" ").slice(1).join(" "),
      email: row.email,
      image: row.image_url || "",
      role: "Penjual",
      totalListings: Number(row.total_listings),
    }));
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});

export default router;
