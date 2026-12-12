// คำนวณราคาให้ตรงกับหน้าเว็บ (ฝั่งเซิร์ฟเวอร์คำนวณเองเสมอ ไม่เชื่อราคาจากเบราว์เซอร์)
const FRAME_FEE = 450;
const PLATFORM_RATE = 0.15; // ค่าธรรมเนียมแพลตฟอร์ม หักจากราคาสินค้าก่อนโอนให้ศิลปิน

const effectivePrice = (a) => Math.round(Number(a.price) * (1 - (a.sale_percent || 0) / 100));

// ตัวเลือกที่ศิลปินสร้างเอง: [{ name: "ขนาด", choices: [{ label: "A4", add: 0 }, { label: "A3", add: 300 }] }, ...]
// ถ้าไม่มี (null) ใช้ตัวเลือกพื้นฐาน: งานวาดมือ = กรอบรูป, งานดิจิทัล = สิทธิ์การใช้งาน · [] = ศิลปินเอาตัวเลือกออกหมด
function customOptions(a) {
  let v = a.options;
  if (typeof v === "string") { try { v = JSON.parse(v); } catch { return null; } }
  return Array.isArray(v) ? v : null;
}

function optionsFor(a) {
  const eff = effectivePrice(a);
  return a.format === "physical"
    ? { none: 0, oak: FRAME_FEE, black: FRAME_FEE }
    : { personal: 0, commercial: Math.round(eff * 1.5) };
}

// คีย์ของตัวเลือกที่สร้างเอง = "c:" + ลำดับตัวเลือกที่เลือกในแต่ละกลุ่ม เช่น "c:1-0"
function customPicks(a, optionKey) {
  const groups = customOptions(a);
  const m = /^c:(\d+(?:-\d+)*)?$/.exec(String(optionKey || ""));
  if (!groups || !m) return null;
  const idx = m[1] ? m[1].split("-").map(Number) : [];
  if (idx.length !== groups.length) return null;
  const picks = groups.map((g, i) => g.choices[idx[i]] && { name: g.name, ...g.choices[idx[i]] });
  return picks.every(Boolean) ? picks : null;
}

function linePrice(a, optionKey) {
  if (customOptions(a)) {
    const picks = customPicks(a, optionKey);
    return picks ? effectivePrice(a) + picks.reduce((s, p) => s + Number(p.add || 0), 0) : null;
  }
  const opts = optionsFor(a);
  if (!(optionKey in opts)) return null;
  return effectivePrice(a) + opts[optionKey];
}

// ข้อความตัวเลือกที่เก็บไว้ในคำสั่งซื้อ (เผื่อศิลปินแก้ตัวเลือกภายหลัง) — ตัวเลือกพื้นฐานหน้าเว็บแปลเอง จึงเก็บค่าว่าง
function optionLabel(a, optionKey) {
  const picks = customPicks(a, optionKey);
  return picks ? picks.map((p) => `${p.name}: ${p.label}`).join(" · ").slice(0, 300) : "";
}

// ตรวจและทำความสะอาดตัวเลือกที่ส่งมาจากฟอร์ม (สูงสุด 5 กลุ่ม กลุ่มละ 10 ตัวเลือก)
function cleanOptions(raw) {
  if (raw === undefined || raw === null || raw === "") return null;
  let v;
  try { v = JSON.parse(raw); } catch { throw new Error("ตัวเลือกไม่ถูกต้อง"); }
  if (!Array.isArray(v)) throw new Error("ตัวเลือกไม่ถูกต้อง");
  const groups = v.map((g) => ({
    name: String(g?.name || "").trim().slice(0, 40),
    choices: (Array.isArray(g?.choices) ? g.choices : []).map((c) => ({
      label: String(c?.label || "").trim().slice(0, 60),
      add: Math.round(Number(c?.add) || 0),
    })).filter((c) => c.label),
  })).filter((g) => g.name || g.choices.length);
  if (!groups.length) return []; // ส่ง [] มา = ไม่มีตัวเลือกเลย (ต่างจากค่าว่าง = ใช้ตัวเลือกพื้นฐาน)
  if (groups.length > 5) throw new Error("สร้างตัวเลือกได้สูงสุด 5 หัวข้อ");
  for (const g of groups) {
    if (!g.name) throw new Error("กรุณาตั้งชื่อหัวข้อตัวเลือก");
    if (!g.choices.length) throw new Error(`หัวข้อ "${g.name}" ต้องมีตัวเลือกอย่างน้อย 1 อย่าง`);
    if (g.choices.length > 10) throw new Error(`หัวข้อ "${g.name}" มีตัวเลือกได้สูงสุด 10 อย่าง`);
    if (g.choices.some((c) => c.add < 0 || c.add > 1000000)) throw new Error("ราคาเพิ่มของตัวเลือกไม่ถูกต้อง");
  }
  return groups;
}

module.exports = { PLATFORM_RATE, effectivePrice, optionsFor, customOptions, linePrice, optionLabel, cleanOptions, FRAME_FEE };
