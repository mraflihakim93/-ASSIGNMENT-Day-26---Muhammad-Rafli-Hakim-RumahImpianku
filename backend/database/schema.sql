-- ============================================================
-- RumahImpian — Schema Database
-- File : backend/database/schema.sql
-- Jalankan di DBeaver / mysql CLI. Membuat database `rumahimpian`.
-- ============================================================

CREATE DATABASE IF NOT EXISTS rumahimpian
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE rumahimpian;

-- ------------------------------------------------------------
-- users — akun pembeli/penjual
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('Pembeli','Penjual') NOT NULL DEFAULT 'Pembeli',
  image_url     VARCHAR(500) NOT NULL DEFAULT '',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- products — listing properti
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  seller_id    INT UNSIGNED NULL,
  title        VARCHAR(180) NOT NULL,
  category     VARCHAR(60)  NOT NULL DEFAULT 'Rumah',
  city         VARCHAR(120) NOT NULL DEFAULT '',
  price        BIGINT UNSIGNED NOT NULL DEFAULT 0,   -- rupiah
  bedrooms     SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  bathrooms    SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  area         INT UNSIGNED NOT NULL DEFAULT 0,       -- m2
  description  TEXT NOT NULL,
  image_url    VARCHAR(500) NOT NULL DEFAULT '',
  status       ENUM('draft','published','archived') NOT NULL DEFAULT 'published',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_products_city (city),
  KEY idx_products_category (category),
  KEY idx_products_status (status),
  CONSTRAINT fk_products_seller
    FOREIGN KEY (seller_id) REFERENCES users (id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
