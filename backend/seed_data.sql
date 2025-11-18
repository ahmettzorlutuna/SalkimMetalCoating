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