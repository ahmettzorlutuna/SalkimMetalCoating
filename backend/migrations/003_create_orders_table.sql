-- Migration: Create orders table
-- Date: 2024-11-19
-- Açıklama: Sipariş tablosu - Sadece kapsayıcı (müşteri bazlı)
-- Kaplama, miktar, birim bilgileri JOB tablosunda tutulur

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  order_name VARCHAR(200) NULL,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  status VARCHAR(20) NOT NULL DEFAULT 'YENİ' CHECK (status IN ('YENİ', 'DEVAM_EDİYOR', 'TAMAMLANDI', 'SEVK_EDİLDİ')),
  created_by_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  shipped_at TIMESTAMP NULL,
  notes TEXT NULL
);

CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- Add order_id to jobs table (foreign key)
ALTER TABLE jobs 
ADD COLUMN order_id INTEGER NULL REFERENCES orders(id) ON DELETE CASCADE;

CREATE INDEX idx_jobs_order ON jobs(order_id);

COMMENT ON TABLE orders IS 'Müşteri siparişleri - Sadece kapsayıcı, detaylar job tablosunda';
COMMENT ON COLUMN orders.order_number IS 'Otomatik: SIP-20241119-00001';
COMMENT ON COLUMN orders.created_by_user_id IS 'Bu siparişi kim açtı';
COMMENT ON COLUMN jobs.order_id IS 'Bu çuvalın ait olduğu sipariş';
