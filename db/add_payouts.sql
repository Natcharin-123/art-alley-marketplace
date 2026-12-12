-- เงินผ่านบัญชี Art Alley ก่อนถึงศิลปิน (โหมดสาธิต ไม่มีการโอนเงินจริง) โดยไม่ลบข้อมูล
-- ลูกค้าจ่าย → Art Alley พักเงินไว้ → ลูกค้ายืนยันรับของ → แอดมินโอนให้ศิลปิน (หักค่าธรรมเนียม 15% จากราคาสินค้า)
-- รันครั้งเดียวใน MySQL Workbench (ถ้ารัน schema.sql + seed.sql ใหม่แล้วไม่ต้องรันไฟล์นี้)
USE artalley;
ALTER TABLE orders
  ADD COLUMN commission_rate DECIMAL(4,3) NOT NULL DEFAULT 0.150 AFTER tracking_no,
  ADD COLUMN payout_status ENUM('held','released') NOT NULL DEFAULT 'held' AFTER commission_rate,
  ADD COLUMN payout_at DATETIME NULL AFTER payout_status,
  ADD COLUMN payout_ref VARCHAR(120) NULL AFTER payout_at;
ALTER TABLE admin_audit MODIFY action ENUM('act_as','suspend','unsuspend','role','hide','unhide','report','payout') NOT NULL;
