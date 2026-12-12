-- อัปเดตฐานข้อมูลเดิมสำหรับตัวกรองหน้าสำรวจผลงาน โดยไม่ลบข้อมูล
--   · สไตล์ใหม่ (นามธรรม, แฟนตาซี) · ประเภทงาน (ดิจิทัล / ดั้งเดิม / สื่อผสม) · วัสดุ-เทคนิค
--   · หัวข้อย่อย (เช่น สัตว์ → แมว สุนัข) — "Character Design" เปลี่ยนชื่อเป็น "Character" และ Fan Art / Original Character ย้ายไปอยู่ใต้หัวข้อนี้
-- รันครั้งเดียวใน MySQL Workbench (ถ้ารัน schema.sql + seed.sql ใหม่แล้วไม่ต้องรันไฟล์นี้)
USE artalley;
ALTER TABLE tags MODIFY category ENUM('style','subject','medium','art_type') NOT NULL;
ALTER TABLE tags ADD COLUMN parent_id INT NULL AFTER category,
  ADD FOREIGN KEY (parent_id) REFERENCES tags(id) ON DELETE CASCADE;
UPDATE tags SET name = 'Character', name_th = 'ตัวละคร', slug = 'character' WHERE id = 8;
UPDATE tags SET parent_id = 8 WHERE id IN (11, 12);
INSERT INTO tags (id, category, parent_id, name, name_th, slug) VALUES
 (15, 'style', NULL, 'Abstract', 'นามธรรม', 'abstract'),
 (16, 'style', NULL, 'Fantasy', 'แฟนตาซี', 'fantasy'),
 (17, 'art_type', NULL, 'Digital Art', 'ศิลปะดิจิทัล', 'digital-art'),
 (18, 'art_type', NULL, 'Traditional Art', 'ศิลปะดั้งเดิม (วาดมือ)', 'traditional-art'),
 (19, 'art_type', NULL, 'Mixed Media', 'สื่อผสม', 'mixed-media'),
 (20, 'medium', NULL, 'Watercolor', 'สีน้ำ', 'medium-watercolor'),
 (21, 'medium', NULL, 'Oil Painting', 'สีน้ำมัน', 'oil-painting'),
 (22, 'medium', NULL, 'Pencil', 'ดินสอ', 'pencil'),
 (23, 'medium', NULL, 'Ink', 'หมึก', 'ink'),
 (24, 'medium', NULL, 'Digital Painting', 'วาดดิจิทัล', 'digital-painting'),
 (25, 'medium', NULL, '3D Modeling', 'โมเดล 3 มิติ', '3d-modeling'),
 (26, 'medium', NULL, 'Other', 'อื่น ๆ', 'other-medium'),
 (27, 'subject', NULL, 'Animal', 'สัตว์', 'animal'),
 (28, 'subject', NULL, 'Nature', 'ธรรมชาติ', 'nature'),
 (29, 'subject', NULL, 'Architecture', 'สถาปัตยกรรม', 'architecture'),
 (30, 'subject', NULL, 'Still Life', 'หุ่นนิ่ง', 'still-life'),
 (31, 'subject', 7, 'Self Portrait', 'ภาพเหมือนตนเอง', 'self-portrait'),
 (32, 'subject', 7, 'Couple', 'คู่รัก', 'couple'),
 (33, 'subject', 7, 'Family', 'ครอบครัว', 'family'),
 (34, 'subject', 7, 'Pet Portrait', 'ภาพสัตว์เลี้ยง', 'pet-portrait'),
 (35, 'subject', 8, 'Game Character', 'ตัวละครเกม', 'game-character'),
 (36, 'subject', 8, 'Chibi', 'จิบิ', 'chibi'),
 (37, 'subject', 10, 'Mountain', 'ภูเขา', 'mountain'),
 (38, 'subject', 10, 'Beach', 'ชายหาด', 'beach'),
 (39, 'subject', 10, 'Cityscape', 'ทิวทัศน์เมือง', 'cityscape'),
 (40, 'subject', 10, 'Countryside', 'ชนบท', 'countryside'),
 (41, 'subject', 27, 'Cat', 'แมว', 'cat'),
 (42, 'subject', 27, 'Dog', 'สุนัข', 'dog'),
 (43, 'subject', 27, 'Bird', 'นก', 'bird'),
 (44, 'subject', 27, 'Wildlife', 'สัตว์ป่า', 'wildlife'),
 (45, 'subject', 28, 'Flowers', 'ดอกไม้', 'flowers'),
 (46, 'subject', 28, 'Forest', 'ป่าไม้', 'forest'),
 (47, 'subject', 28, 'Plants', 'ต้นไม้', 'plants'),
 (48, 'subject', 29, 'Buildings', 'อาคาร', 'buildings'),
 (49, 'subject', 29, 'Temple', 'วัด', 'temple'),
 (50, 'subject', 29, 'House', 'บ้าน', 'house'),
 (51, 'subject', 30, 'Food', 'อาหาร', 'food'),
 (52, 'subject', 30, 'Objects', 'สิ่งของ', 'objects');
