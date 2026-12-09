-- Dragon Book database setup for XAMPP / MySQL
-- Run this script in phpMyAdmin or the MySQL client.

CREATE DATABASE IF NOT EXISTS dragon_book_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE dragon_book_db;

CREATE TABLE IF NOT EXISTS dragons (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  image_path VARCHAR(255) DEFAULT NULL,
  level TINYINT UNSIGNED NOT NULL,
  mutation_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
  legendary_color TINYINT(1) NOT NULL DEFAULT 0,
  legendary_eyes TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
