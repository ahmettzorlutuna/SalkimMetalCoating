-- SalkimBarkod - Metal Kaplama Takip Sistemi
-- Veritabanı Şeması v2.0
-- Oluşturulma: 2025-11-14

-- ============================================
-- TABLOLARI SIL (EĞER VARSA) - GELİŞTİRME İÇİN
-- ============================================
DROP TABLE IF EXISTS shipments CASCADE;
DROP TABLE IF EXISTS jobs CASCADE;
DROP TABLE IF EXISTS coatings CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================
-- 1. DEPARTMENTS (BÖLÜMLER)
-- ============================================
CREATE TABLE departments (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Örnek departmanlar
INSERT INTO departments (name, description) VALUES 
    ('Kalay Bölümü', 'Kalay kaplama işlemleri'),
    ('Nikel Bölümü', 'Nikel kaplama işlemleri'),
    ('Altın Bölümü', 'Altın kaplama işlemleri'),
    ('Gümüş Bölümü', 'Gümüş kaplama işlemleri');

-- ============================================
-- 2. USERS (KULLANICILAR)
-- ============================================
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
    full_name VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin kullanıcı (şifre: admin123 - hash'lenmiş hali)
INSERT INTO users (username, password_hash, role, full_name) VALUES 
    ('admin', '$2b$10$YourHashedPasswordHere', 'admin', 'Sistem Yöneticisi');

-- ============================================
-- 3. CUSTOMERS (MÜŞTERİLER)
-- ============================================
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL UNIQUE,
    phone VARCHAR(20),
    address TEXT,
    description TEXT,
    created_by_user_id INTEGER NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Örnek müşteriler
INSERT INTO customers (name, phone, address, created_by_user_id) VALUES 
    ('A Firması', '0532 123 45 67', 'İstanbul, Türkiye', 1),
    ('B Şirketi', '0533 234 56 78', 'Ankara, Türkiye', 1);

-- ============================================
-- 4. COATINGS (KAPLAMALAR)
-- ============================================
-- Eski: product_types + colors
-- Yeni: Tek tablo - Kaplama Türü (ör: Bakır Kalay, Mirollay Pirinç)
CREATE TABLE coatings (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL UNIQUE,
    unit VARCHAR(10) NOT NULL DEFAULT 'kg', -- kg, adet, lt, m
    unit_price DECIMAL(10, 2) DEFAULT 0.00,
    description TEXT,
    created_by_user_id INTEGER NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_unit CHECK (unit IN ('kg', 'adet', 'lt', 'm'))
);

-- Örnek kaplamalar
INSERT INTO coatings (name, unit, unit_price, created_by_user_id) VALUES 
    ('Bakır Kalay', 'kg', 150.00, 1),
    ('Mirollay Pirinç', 'kg', 200.00, 1),
    ('Nikel Parlak', 'kg', 180.00, 1),
    ('Altın Kaplama', 'adet', 5.50, 1),
    ('Gümüş Mat', 'kg', 220.00, 1);

-- ============================================
-- 5. JOBS (İŞ GİRİŞLERİ - ÇUVALlar)
-- ============================================
-- Her kayıt = 1 çuval/parti
-- Her çuvalın kendine özel barkodu var
CREATE TABLE jobs (
    id SERIAL PRIMARY KEY,
    job_barcode VARCHAR(50) NOT NULL UNIQUE, -- ÖRN: JOB-2024-00001
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    coating_id INTEGER NOT NULL REFERENCES coatings(id) ON DELETE RESTRICT,
    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
    
    -- Miktar bilgileri
    quantity_received DECIMAL(10, 3) NOT NULL, -- Tartıdan gelen (ör: 25.450 kg)
    unit VARCHAR(10) NOT NULL DEFAULT 'kg',
    
    -- Lokasyon ve durum
    location VARCHAR(100) NOT NULL, -- Hangi depoda/rafta
    status VARCHAR(20) NOT NULL DEFAULT 'GELDI',
    
    -- Kim, ne zaman
    created_by_user_id INTEGER NOT NULL REFERENCES users(id),
    received_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Kaplama tarihleri
    coating_started_at TIMESTAMP,
    coating_completed_at TIMESTAMP,
    
    -- Notlar
    notes TEXT,
    
    CONSTRAINT chk_status CHECK (status IN ('GELDI', 'KAPLAMADA', 'TAMAMLANDI', 'SEVK_EDILDI')),
    CONSTRAINT chk_quantity CHECK (quantity_received > 0)
);

-- Index'ler (arama performansı için)
CREATE INDEX idx_jobs_barcode ON jobs(job_barcode);
CREATE INDEX idx_jobs_customer ON jobs(customer_id);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_received_date ON jobs(received_date);

-- ============================================
-- 6. SHIPMENTS (SEVKİYATLAR)
-- ============================================
CREATE TABLE shipments (
    id SERIAL PRIMARY KEY,
    shipment_barcode VARCHAR(50) NOT NULL UNIQUE,
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    
    -- Sevkiyat detayları
    shipment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_quantity DECIMAL(10, 3) NOT NULL,
    unit VARCHAR(10) NOT NULL DEFAULT 'kg',
    
    -- Hangi job'lar sevk edildi (JSON array: [1, 2, 3, 4])
    job_ids INTEGER[] NOT NULL,
    
    -- Kim, ne zaman
    created_by_user_id INTEGER NOT NULL REFERENCES users(id),
    notes TEXT,
    
    CONSTRAINT chk_shipment_quantity CHECK (total_quantity > 0)
);

-- Index'ler
CREATE INDEX idx_shipments_customer ON shipments(customer_id);
CREATE INDEX idx_shipments_date ON shipments(shipment_date);

-- ============================================
-- BARKOD OLUŞTURMA FONKSİYONU
-- ============================================
-- Otomatik barkod üretimi için sequence
CREATE SEQUENCE job_barcode_seq START 1;
CREATE SEQUENCE shipment_barcode_seq START 1;

-- Örnek kullanım: 'JOB-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD(nextval('job_barcode_seq')::TEXT, 5, '0')
-- Sonuç: JOB-20241114-00001

-- ============================================
-- VIEWS (RAPORLAMA İÇİN)
-- ============================================

-- Müşteri bazında özet
CREATE VIEW customer_summary AS
SELECT 
    c.id,
    c.name,
    COUNT(DISTINCT j.id) as total_jobs,
    SUM(CASE WHEN j.status = 'GELDI' THEN j.quantity_received ELSE 0 END) as quantity_waiting,
    SUM(CASE WHEN j.status = 'KAPLAMADA' THEN j.quantity_received ELSE 0 END) as quantity_in_progress,
    SUM(CASE WHEN j.status = 'TAMAMLANDI' THEN j.quantity_received ELSE 0 END) as quantity_completed,
    SUM(CASE WHEN j.status = 'SEVK_EDILDI' THEN j.quantity_received ELSE 0 END) as quantity_shipped
FROM customers c
LEFT JOIN jobs j ON c.id = j.customer_id
GROUP BY c.id, c.name;

-- Kaplama bazında özet
CREATE VIEW coating_summary AS
SELECT 
    co.id,
    co.name,
    co.unit,
    COUNT(j.id) as total_jobs,
    SUM(j.quantity_received) as total_quantity,
    co.unit_price,
    SUM(j.quantity_received * co.unit_price) as total_value
FROM coatings co
LEFT JOIN jobs j ON co.id = j.coating_id
GROUP BY co.id, co.name, co.unit, co.unit_price;

-- ============================================
-- YORUM VE AÇIKLAMALAR
-- ============================================

COMMENT ON TABLE departments IS 'Bölümler (Kalay, Nikel, vb.)';
COMMENT ON TABLE users IS 'Sistem kullanıcıları ve personel';
COMMENT ON TABLE customers IS 'Müşteri firmaları';
COMMENT ON TABLE coatings IS 'Kaplama türleri (eski product_type + color birleşimi)';
COMMENT ON TABLE jobs IS 'İş girişleri - Her kayıt bir çuval/parti. Her çuvalın ayrı barkodu var.';
COMMENT ON TABLE shipments IS 'Sevkiyat kayıtları';

COMMENT ON COLUMN jobs.job_barcode IS 'Her çuvalın benzersiz takip numarası (ör: JOB-20241114-00001)';
COMMENT ON COLUMN jobs.quantity_received IS 'Tartıdan gelen ağırlık/miktar (ondalıklı)';
COMMENT ON COLUMN jobs.location IS 'Depo/Raf konumu';
COMMENT ON COLUMN jobs.status IS 'GELDI -> KAPLAMADA -> TAMAMLANDI -> SEVK_EDILDI';

-- ============================================
-- BİTİŞ
-- ============================================
