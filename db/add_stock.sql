-- อัปเดตฐานข้อมูลเดิมให้รองรับจำนวนชิ้น (สต็อก) ของงานวาดมือ โดยไม่ลบข้อมูล
-- รันครั้งเดียวใน MySQL Workbench (ถ้ารัน schema.sql ใหม่แล้วไม่ต้องรันไฟล์นี้)
USE artalley;
ALTER TABLE artworks    ADD COLUMN stock INT NOT NULL DEFAULT 1 CHECK (stock >= 0) AFTER availability;
ALTER TABLE cart_items  ADD COLUMN qty INT NOT NULL DEFAULT 1 AFTER note;
ALTER TABLE order_items ADD COLUMN qty INT NOT NULL DEFAULT 1 AFTER note;
UPDATE artworks SET stock = 0 WHERE format = 'physical' AND availability = 'sold';
