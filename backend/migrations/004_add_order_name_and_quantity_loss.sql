-- Migration: Add order_name to orders table and quantity_loss to jobs table
-- Date: 2024-11-19
-- Açıklama: 
--   1. orders tablosuna order_name kolonu ekleniyor (sipariş ismi)
--   2. jobs tablosuna quantity_loss kolonu ekleniyor (fire/kayıp miktarı)

-- Orders tablosuna order_name ekle
ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_name VARCHAR(200) NULL;

COMMENT ON COLUMN orders.order_name IS 'Sipariş ismi (opsiyonel): "ABC Firma - Ocak Teslimatı"';

-- Jobs tablosuna quantity_loss ekle
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS quantity_loss DECIMAL(10, 3) NULL DEFAULT NULL;

COMMENT ON COLUMN jobs.quantity_loss IS 'Çıkışta tartıldığında tespit edilen fire/kayıp miktarı';
