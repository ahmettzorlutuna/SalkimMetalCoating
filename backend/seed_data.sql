-- Örnek Departmanlar Ekle
INSERT INTO departments (name, description, created_at) VALUES
('Kaplama 1', 'Birinci kaplama bölümü', NOW()),
('Kaplama 2', 'İkinci kaplama bölümü', NOW()),
('Paketleme', 'Paketleme ve sevkiyat hazırlık', NOW()),
('Kalite Kontrol', 'Kalite kontrol ve test', NOW())
ON CONFLICT DO NOTHING;

-- Kullanıcılar (önce ekle çünkü coatings ve customers foreign key kullanıyor)
-- Şifre: 123456 (bcrypt hash'i)
INSERT INTO users (username, password_hash, role, department_id, full_name, is_active, created_at)
VALUES 
('admin', '$2b$10$DMzS6ILC5Td/fm.aNpDhde7/TA0G1k8oKd1HL1h.QaTS50PYtEagu', 'admin', NULL, 'Admin Kullanıcı', true, NOW()),
('operator1', '$2b$10$DMzS6ILC5Td/fm.aNpDhde7/TA0G1k8oKd1HL1h.QaTS50PYtEagu', 'user', 1, 'Operatör 1', true, NOW()),
('operator2', '$2b$10$DMzS6ILC5Td/fm.aNpDhde7/TA0G1k8oKd1HL1h.QaTS50PYtEagu', 'user', 2, 'Operatör 2', true, NOW())
ON CONFLICT (username) DO NOTHING;

-- Örnek Kaplamalar Ekle (users'tan sonra)
INSERT INTO coatings (name, unit, unit_price, description, created_by_user_id, created_at, updated_at) VALUES
('Bakır Kalay', 'kg', 15.50, 'Bakır kalay kaplama', 1, NOW(), NOW()),
('Nikel Krom', 'kg', 18.75, 'Nikel krom kaplama', 1, NOW(), NOW()),
('Çinko', 'kg', 12.00, 'Çinko kaplama', 1, NOW(), NOW()),
('Altın', 'kg', 250.00, 'Altın kaplama', 1, NOW(), NOW()),
('Gümüş', 'kg', 45.00, 'Gümüş kaplama', 1, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Örnek Müşteriler Ekle (users'tan sonra)
INSERT INTO customers (name, phone, address, description, created_by_user_id, created_at, updated_at) VALUES
('ABC Otomotiv', '0212 555 0001', 'İstanbul', 'Otomotiv parça üreticisi', 1, NOW(), NOW()),
('XYZ Mobilya', '0216 555 0002', 'Ankara', 'Mobilya aksesuarları', 1, NOW(), NOW()),
('DEF Elektronik', '0312 555 0003', 'İzmir', 'Elektronik komponent', 1, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Örnek İşler Ekle (dashboard grafikleri için)
INSERT INTO jobs (job_barcode, customer_id, coating_id, department_id, quantity_received, unit, location, status, received_date, created_by_user_id) VALUES
-- Bugünkü işler
('JOB-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-00001', 1, 1, 1, 150.5, 'kg', 'Depo-A1', 'TAMAMLANDI', NOW(), 1),
('JOB-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-00002', 2, 2, 1, 200.0, 'kg', 'Depo-A2', 'KAPLAMADA', NOW(), 1),
('JOB-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-00003', 3, 3, 2, 75.25, 'kg', 'Depo-B1', 'GELDI', NOW(), 1),
-- Bu ayki işler
('JOB-' || TO_CHAR(NOW() - INTERVAL '5 days', 'YYYYMMDD') || '-00004', 1, 2, 2, 300.0, 'kg', 'Depo-B2', 'SEVK_EDILDI', NOW() - INTERVAL '5 days', 1),
('JOB-' || TO_CHAR(NOW() - INTERVAL '10 days', 'YYYYMMDD') || '-00005', 2, 1, 3, 120.5, 'kg', 'Depo-C1', 'TAMAMLANDI', NOW() - INTERVAL '10 days', 1),
('JOB-' || TO_CHAR(NOW() - INTERVAL '15 days', 'YYYYMMDD') || '-00006', 3, 4, 1, 50.0, 'kg', 'Depo-A3', 'SEVK_EDILDI', NOW() - INTERVAL '15 days', 1),
('JOB-' || TO_CHAR(NOW() - INTERVAL '20 days', 'YYYYMMDD') || '-00007', 1, 5, 4, 180.75, 'kg', 'Depo-D1', 'SEVK_EDILDI', NOW() - INTERVAL '20 days', 1),
-- Geçen ay
('JOB-' || TO_CHAR(NOW() - INTERVAL '35 days', 'YYYYMMDD') || '-00008', 2, 3, 2, 250.0, 'kg', 'Depo-B3', 'SEVK_EDILDI', NOW() - INTERVAL '35 days', 1),
('JOB-' || TO_CHAR(NOW() - INTERVAL '40 days', 'YYYYMMDD') || '-00009', 3, 1, 1, 175.5, 'kg', 'Depo-A4', 'SEVK_EDILDI', NOW() - INTERVAL '40 days', 1)
ON CONFLICT (job_barcode) DO NOTHING;