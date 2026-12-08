import { Router } from "express";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function mapProduct(row) {
  return {
    id: row.id,
    sellerId: row.seller_id,
    sellerName: row.seller_name ?? null,
    title: row.title,
    category: row.category,
    city: row.city,
    price: Number(row.price),
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    area: row.area,
    description: row.description,
    image: row.image_url,
    createdAt: row.created_at,
  };
}

const BASE_SELECT = `
  SELECT p.*, u.name AS seller_name
  FROM products p
  LEFT JOIN users u ON u.id = p.seller_id
`;

// GET /api/products?category=&city=&q=
router.get("/", async (req, res, next) => {
  try {
    const { category, city, q } = req.query;
    const where = ["p.status = 'published'"];
    const params = [];
    if (category) {
      where.push("p.category = ?");
      params.push(category);
    }
    if (city) {
      where.push("p.city = ?");
      params.push(city);
    }
    if (q) {
      where.push("(p.title LIKE ? OR p.city LIKE ?)");
      params.push(`%${q}%`, `%${q}%`);
    }

    const [rows] = await pool.query(
      `${BASE_SELECT} WHERE ${where.join(" AND ")} ORDER BY p.id DESC`,
      params
    );
    res.json({ success: true, count: rows.length, data: rows.map(mapProduct) });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/mine/list (listing milik user login)
router.get("/mine/list", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `${BASE_SELECT} WHERE p.seller_id = ? ORDER BY p.id DESC`,
      [req.user.id]
    );
    res.json({ success: true, count: rows.length, data: rows.map(mapProduct) });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res, next) => {
  try {
    const [rows] = await pool.query(`${BASE_SELECT} WHERE p.id = ? LIMIT 1`, [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Properti tidak ditemukan." });
    }
    res.json({ success: true, data: mapProduct(rows[0]) });
  } catch (err) {
    next(err);
  }
});

// POST /api/products (butuh login)
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const {
      title,
      category = "Rumah",
      city = "",
      price = 0,
      bedrooms = 0,
      bathrooms = 0,
      area = 0,
      description = "",
      image = "",
    } = req.body || {};

    if (!title || String(title).trim().length < 3) {
      return res
        .status(400)
        .json({ success: false, message: "Judul minimal 3 karakter." });
    }

    const [result] = await pool.query(
      `INSERT INTO products
        (seller_id, title, category, city, price, bedrooms, bathrooms, area, description, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        String(title).trim(),
        category,
        city,
        Number(price) || 0,
        Number(bedrooms) || 0,
        Number(bathrooms) || 0,
        Number(area) || 0,
        description,
        image,
      ]
    );
    const [rows] = await pool.query(`${BASE_SELECT} WHERE p.id = ?`, [result.insertId]);
    res.status(201).json({ success: true, data: mapProduct(rows[0]) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id (hanya pemilik)
router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const [owned] = await pool.query(
      "SELECT id, seller_id FROM products WHERE id = ? LIMIT 1",
      [req.params.id]
    );
    if (owned.length === 0) {
      return res.status(404).json({ success: false, message: "Properti tidak ditemukan." });
    }
    if (owned[0].seller_id !== req.user.id) {
      return res.status(403).json({ success: false, message: "Bukan properti Anda." });
    }

    const fields = [
      ["title", "title"],
      ["category", "category"],
      ["city", "city"],
      ["price", "price"],
      ["bedrooms", "bedrooms"],
      ["bathrooms", "bathrooms"],
      ["area", "area"],
      ["description", "description"],
      ["image", "image_url"],
    ];
    const sets = [];
    const values = [];
    for (const [key, column] of fields) {
      if (req.body[key] !== undefined) {
        sets.push(`${column} = ?`);
        values.push(req.body[key]);
      }
    }
    if (sets.length === 0) {
      return res.status(400).json({ success: false, message: "Tidak ada data untuk diubah." });
    }
    values.push(req.params.id);
    await pool.query(`UPDATE products SET ${sets.join(", ")} WHERE id = ?`, values);

    const [rows] = await pool.query(`${BASE_SELECT} WHERE p.id = ?`, [req.params.id]);
    res.json({ success: true, data: mapProduct(rows[0]) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id (hanya pemilik)
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const [owned] = await pool.query(
      "SELECT seller_id FROM products WHERE id = ? LIMIT 1",
      [req.params.id]
    );
    if (owned.length === 0) {
      return res.status(404).json({ success: false, message: "Properti tidak ditemukan." });
    }
    if (owned[0].seller_id !== req.user.id) {
      return res.status(403).json({ success: false, message: "Bukan properti Anda." });
    }
    await pool.query("DELETE FROM products WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Properti dihapus." });
  } catch (err) {
    next(err);
  }
});

export default router;
