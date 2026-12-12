-- เพิ่มสถานะ "หยุดขายชั่วคราว" (paused) ให้ผลงาน โดยไม่ลบข้อมูล — ผลงานยังแสดงอยู่ ซื้อไม่ได้ และเก็บจำนวนชิ้นที่เหลือไว้
-- รันครั้งเดียวใน MySQL Workbench (ถ้ารัน schema.sql + seed.sql ใหม่แล้วไม่ต้องรันไฟล์นี้)
USE artalley;
ALTER TABLE artworks MODIFY availability ENUM('available','reserved','sold','paused') NOT NULL DEFAULT 'available';
