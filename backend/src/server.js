import "dotenv/config";
import express from "express";
import cors from "cors";
import { testConnection } from "./db.js";
import authRouter from "./routes/auth.js";
import productsRouter from "./routes/products.js";
import sellersRouter from "./routes/sellers.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const origins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

app.use(cors({ origin: origins.length ? origins : true }));
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", async (req, res) => {
  try {
    await testConnection();
    res.json({ success: true, message: "API & database OK" });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Database tidak dapat diakses",
      error: err.message,
    });
  }
});

app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/sellers", sellersRouter);

app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

app.use((err, req, res, next) => {
  console.error("[ERROR]", err.message);
  res.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
    error: err.message,
  });
});

async function start() {
  try {
    await testConnection();
    console.log("[DB] Koneksi MySQL berhasil.");
  } catch (err) {
    console.error("[DB] GAGAL koneksi MySQL:", err.message);
    console.error("     Periksa backend/.env dan pastikan MySQL berjalan.");
  }
  app.listen(PORT, () => {
    console.log(`[SERVER] RumahImpian API berjalan di http://localhost:${PORT}`);
  });
}

start();
