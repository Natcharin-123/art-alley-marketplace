-- อัปเดตฐานข้อมูลเดิมให้ศิลปินสร้างตัวเลือกเองได้ (ขนาด กรอบ ฯลฯ) โดยไม่ลบข้อมูล
-- รันครั้งเดียวใน MySQL Workbench หลัง add_stock.sql (ถ้ารัน schema.sql ใหม่แล้วไม่ต้องรันไฟล์นี้)
USE artalley;
ALTER TABLE artworks    ADD COLUMN options JSON NULL AFTER stock;
ALTER TABLE order_items ADD COLUMN option_label VARCHAR(300) NOT NULL DEFAULT '' AFTER option_key;
