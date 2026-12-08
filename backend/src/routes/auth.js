import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { requireAuth, signToken } from "../middleware/auth.js";

const router = Router();
const SALT_ROUNDS = 10;

function publicUser(row) {
  return {
    id: row.id,
    name: row.name,
    firstName: String(row.name || "").split(" ")[0] || "",
    email: row.email,
    role: row.role,
    image: row.image_url || "",
  };
}

function validateRegister({ name, email, password }) {
  if (!name || name.trim().length < 2) return "Nama minimal 2 karakter.";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Format email tidak valid.";
  if (!password || password.length < 6) return "Password minimal 6 karakter.";
  return null;
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body || {};
    const error = validateRegister({ name, email, password });
    if (error) return res.status(400).json({ success: false, message: error });

    const normalizedEmail = String(email).trim().toLowerCase();
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [normalizedEmail]
    );
    if (existing.length > 0) {
      return res
        .status(409)
        .json({ success: false, message: "Email sudah terdaftar. Silakan login." });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const safeRole = role === "Penjual" ? "Penjual" : "Pembeli";
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      [String(name).trim(), normalizedEmail, passwordHash, safeRole]
    );

    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [
      result.insertId,
    ]);
    const user = rows[0];
    res.status(201).json({
      success: true,
      message: "Registrasi berhasil.",
      token: signToken(user),
      data: publicUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email dan password wajib diisi." });
    }

    const [rows] = await pool.query(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [String(email).trim().toLowerCase()]
    );
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "Email atau password salah." });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: "Email atau password salah." });
    }

    res.json({
      success: true,
      message: "Login berhasil.",
      token: signToken(user),
      data: publicUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE id = ? LIMIT 1", [
      req.user.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "User tidak ditemukan." });
    }
    res.json({ success: true, data: publicUser(rows[0]) });
  } catch (err) {
    next(err);
  }
});

export default router;
