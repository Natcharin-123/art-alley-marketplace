-- อัปเดตฐานข้อมูลเดิมให้เก็บชื่อเมืองในอีกภาษาได้ โดยไม่ลบข้อมูล (ใส่คำแปลให้ข้อมูลตัวอย่างด้วย)
-- รันครั้งเดียวใน MySQL Workbench หลัง add_translations.sql (ถ้ารัน schema.sql + seed.sql ใหม่แล้วไม่ต้องรันไฟล์นี้)
USE artalley;
ALTER TABLE artist_profiles ADD COLUMN city_tr VARCHAR(100) NULL AFTER city;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.city_tr = 'Chiang Mai' WHERE p.user_id = 3 AND u.is_demo;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.city_tr = 'Bangkok' WHERE p.user_id = 4 AND u.is_demo;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.city_tr = 'Khon Kaen' WHERE p.user_id = 5 AND u.is_demo;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.city_tr = 'Phuket' WHERE p.user_id = 6 AND u.is_demo;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.city_tr = 'Bangkok' WHERE p.user_id = 7 AND u.is_demo;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.city_tr = 'Nakhon Ratchasima' WHERE p.user_id = 8 AND u.is_demo;
