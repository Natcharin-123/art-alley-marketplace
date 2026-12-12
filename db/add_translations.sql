-- อัปเดตฐานข้อมูลเดิมให้เก็บคำแปลได้ (ชื่อผลงาน คำอธิบาย ชื่อที่แสดง แนะนำตัวศิลปิน) โดยไม่ลบข้อมูล
-- ศิลปินเขียนคำแปลเองในฟอร์ม · ไฟล์นี้ใส่คำแปลให้ข้อมูลตัวอย่างด้วย
-- รันครั้งเดียวใน MySQL Workbench (ถ้ารัน schema.sql + seed.sql ใหม่แล้วไม่ต้องรันไฟล์นี้)
USE artalley;
ALTER TABLE artworks        ADD COLUMN title_tr VARCHAR(200) NOT NULL DEFAULT '' AFTER description,
                            ADD COLUMN description_tr TEXT NULL AFTER title_tr;
ALTER TABLE users           ADD COLUMN display_name_tr VARCHAR(100) NOT NULL DEFAULT '' AFTER display_name;
ALTER TABLE artist_profiles ADD COLUMN bio_tr TEXT NULL AFTER bio;
UPDATE artworks SET title_tr = 'Morning Flower Field', description_tr = 'Watercolor on 300 gsm paper, A4 size' WHERE id = 1 AND is_demo;
UPDATE artworks SET title_tr = 'Chiang Mai Morning Market', description_tr = 'Watercolor illustration of a morning market scene, A3 size' WHERE id = 2 AND is_demo;
UPDATE artworks SET title_tr = 'Pixel Warrior', description_tr = '64x64 game character with a walking animation (PNG + GIF files)' WHERE id = 3 AND is_demo;
UPDATE artworks SET title_tr = 'Pixel Village', description_tr = 'RPG-style game scene, 320x180' WHERE id = 4 AND is_demo;
UPDATE artworks SET title_tr = 'Portrait of Grandma', description_tr = 'Oil portrait on canvas' WHERE id = 5 AND is_demo;
UPDATE artworks SET title_tr = 'Digital Portrait', description_tr = 'High-resolution digital portrait, PSD file included' WHERE id = 6 AND is_demo;
UPDATE artworks SET title_tr = 'Mischievous Orange Cat', description_tr = 'Brightly colored cartoon cat, transparent PNG, great for stickers' WHERE id = 7 AND is_demo;
UPDATE artworks SET title_tr = 'Cartoon Family', description_tr = 'A family drawn in cartoon style — a commission sample' WHERE id = 8 AND is_demo;
UPDATE artworks SET title_tr = 'Girl Under the Moonlight', description_tr = 'Anime-style original character, 4K file' WHERE id = 9 AND is_demo;
UPDATE artworks SET title_tr = 'Character Design: The Mage', description_tr = 'Character sheet with 3 views' WHERE id = 10 AND is_demo;
UPDATE artworks SET title_tr = 'Mountains in the Mist', description_tr = 'Minimalist landscape, print-ready A2 file' WHERE id = 11 AND is_demo;
UPDATE artworks SET title_tr = 'Lake at Dusk', description_tr = 'Acrylic on canvas, 40x60 cm' WHERE id = 12 AND is_demo;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.bio_tr = 'Warm-toned watercolors. I love flowers and small-town scenery.' WHERE p.user_id = 3 AND u.is_demo;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.bio_tr = 'Pixel artist taking commissions for game characters and icons.' WHERE p.user_id = 4 AND u.is_demo;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.bio_tr = 'Realistic portraits in both digital and oil.' WHERE p.user_id = 5 AND u.is_demo;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.bio_tr = 'Fun, colorful cartoons — perfect for gifts and stickers.' WHERE p.user_id = 6 AND u.is_demo;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.bio_tr = 'Anime-style artist designing original characters and fan art.' WHERE p.user_id = 7 AND u.is_demo;
UPDATE artist_profiles p JOIN users u ON u.id = p.user_id SET p.bio_tr = 'Minimalist landscapes focused on light and open space.' WHERE p.user_id = 8 AND u.is_demo;
UPDATE users SET display_name_tr = 'Demo Customer' WHERE id = 2 AND is_demo;
UPDATE users SET display_name_tr = 'Mali Watercolor' WHERE id = 3 AND is_demo;
UPDATE users SET display_name_tr = 'Ton Cartoon' WHERE id = 6 AND is_demo;
UPDATE users SET display_name_tr = 'Ploy Anime' WHERE id = 7 AND is_demo;
UPDATE users SET display_name_tr = 'Arthit Landscape' WHERE id = 8 AND is_demo;
UPDATE users SET display_name_tr = 'Nat' WHERE id = 23 AND is_demo;
UPDATE users SET display_name_tr = 'Pin' WHERE id = 25 AND is_demo;
UPDATE users SET display_name_tr = 'Prae' WHERE id = 27 AND is_demo;
