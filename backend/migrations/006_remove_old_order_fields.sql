-- Migration: Remove old fields from orders table that are no longer needed
-- Date: 2024-11-19
-- Açıklama: 
--   Orders tablosu sadece container olmalı, coating/unit/quantity bilgileri JOB'larda
--   1. coating_id kaldırılıyor (job'larda farklı coating olabilir)
--   2. total_quantity_received kaldırılıyor (frontend'de hesaplanacak)
--   3. total_quantity_completed kaldırılıyor (frontend'de hesaplanacak)
--   4. unit kaldırılıyor (job'larda farklı birimler olabilir)

-- Foreign key constraint'i kaldır
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_coating_id_fkey;

-- Gereksiz kolonları kaldır
ALTER TABLE orders DROP COLUMN IF EXISTS coating_id;
ALTER TABLE orders DROP COLUMN IF EXISTS total_quantity_received;
ALTER TABLE orders DROP COLUMN IF EXISTS total_quantity_completed;
ALTER TABLE orders DROP COLUMN IF EXISTS unit;
