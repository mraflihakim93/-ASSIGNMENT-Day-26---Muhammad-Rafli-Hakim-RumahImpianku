-- ============================================================
-- RumahImpian — Seed contoh data (opsional)
-- File : backend/database/seed.sql
-- Jalankan SETELAH schema.sql.
-- Password semua akun contoh: "rahasia123"
-- ============================================================

USE rumahimpian;

-- Hash bcrypt untuk "rahasia123" (cost 10)
SET @PW := '$2b$10$Rd5mhaMvgdr4FbnnHXjmAOP/TW.IzJcKPnCL0KSV.1Y0htmn.MuFO';

INSERT INTO users (name, email, password_hash, role) VALUES
  ('Sari Nugraheni', 'sari@rumahimpian.id', @PW, 'Penjual'),
  ('Budi Santoso', 'budi@rumahimpian.id', @PW, 'Penjual'),
  ('Rina Pembeli', 'rina@rumahimpian.id', @PW, 'Pembeli')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO products (seller_id, title, category, city, price, bedrooms, bathrooms, area, description, image_url) VALUES
  (1, 'Rumah 2 Lantai Antapani', 'Rumah', 'Bandung', 1350000000, 3, 2, 128,
   'Rumah 2 lantai siap huni di Antapani, dekat sekolah dan akses tol.',
   'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'),
  (1, 'Villa Dago Atas', 'Villa', 'Bandung', 3200000000, 4, 3, 240,
   'Villa dengan pemandangan kota, cocok untuk investasi.',
   'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80'),
  (2, 'Ruko Setiabudi', 'Ruko', 'Bandung', 2100000000, 0, 0, 90,
   'Ruko strategis di jalan utama, ideal untuk usaha.',
   'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=80'),
  (2, 'Apartemen Gateway Cicadas', 'Apartemen', 'Bandung', 650000000, 2, 1, 48,
   'Apartemen furnished, fasilitas lengkap dan dekat kampus.',
   'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1200&q=80');
