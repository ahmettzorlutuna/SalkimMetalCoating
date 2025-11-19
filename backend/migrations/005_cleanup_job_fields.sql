-- Migration: Remove unused fields from jobs table
-- Date: 2024-11-19
-- Açıklama: 
--   1. location kolonu kaldırılıyor (şu an ihtiyaç yok)
--   2. coating_started_at kolonu kaldırılıyor (status yeterli)
--   3. coating_completed_at kolonu kaldırılıyor (status yeterli)
--   4. KAPLAMADA status enum değeri kaldırılıyor

-- Status'u sadece 3 değere düşür
ALTER TABLE jobs DROP CONSTRAINT IF EXISTS jobs_status_check;
ALTER TABLE jobs ADD CONSTRAINT jobs_status_check CHECK (status IN ('GELDI', 'TAMAMLANDI', 'SEVK_EDILDI'));

-- Eğer KAPLAMADA statüsünde kayıt varsa GELDI'ye çevir
UPDATE jobs SET status = 'GELDI' WHERE status = 'KAPLAMADA';

-- Gereksiz kolonları kaldır
ALTER TABLE jobs DROP COLUMN IF EXISTS location;
ALTER TABLE jobs DROP COLUMN IF EXISTS coating_started_at;
ALTER TABLE jobs DROP COLUMN IF EXISTS coating_completed_at;
