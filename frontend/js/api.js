// =====================================================================
// api.js — คุยกับ backend
//   api("/api/xxx")                                  GET
//   api("/api/xxx", { method: "POST", body: {...} })  ส่ง JSON
//   api("/api/xxx", { method: "POST", form: fd })     ส่งไฟล์ (FormData)
// =====================================================================
const TOKEN_KEY = "artalley_token";
const ADMIN_TOKEN_KEY = "artalley_admin_token"; // เก็บโทเคนแอดมินไว้ตอน "เข้าใช้ในฐานะ"

// การเข้าสู่ระบบแยกตามแท็บ (sessionStorage) — เปิดหลายแท็บเป็นคนละผู้ใช้พร้อมกันได้ ไม่ทับกัน
// localStorage จำแค่ "ผู้ใช้ล่าสุด" ไว้ให้แท็บที่เปิดใหม่เข้าสู่ระบบอยู่แล้ว (ไม่กระทบแท็บที่เปิดอยู่)
const TAB_INIT_KEY = "artalley_tab_init";
const store = (s) => ({
  get: (k) => { try { return s().getItem(k); } catch { return null; } },
  set: (k, v) => { try { s().setItem(k, v); } catch { /* โหมดส่วนตัว/บล็อกที่เก็บข้อมูล */ } },
  del: (k) => { try { s().removeItem(k); } catch { /* เหมือนด้านบน */ } },
});
const tabStore = store(() => sessionStorage), sharedStore = store(() => localStorage);
if (!tabStore.get(TAB_INIT_KEY)) { // แท็บใหม่: เริ่มจากผู้ใช้ล่าสุด ครั้งเดียว
  const last = sharedStore.get(TOKEN_KEY);
  if (last) tabStore.set(TOKEN_KEY, last);
  tabStore.set(TAB_INIT_KEY, "1");
}
const getToken = () => tabStore.get(TOKEN_KEY);
function setToken(token, remember = true) { // remember=false: ไม่ให้แท็บใหม่ใช้ต่อ (เช่น ตอนแอดมิน "เข้าใช้ในฐานะ")
  const prev = getToken();
  if (token) { tabStore.set(TOKEN_KEY, token); if (remember) sharedStore.set(TOKEN_KEY, token); }
  else { tabStore.del(TOKEN_KEY); if (sharedStore.get(TOKEN_KEY) === prev) sharedStore.del(TOKEN_KEY); } // ออกจากระบบเฉพาะแท็บนี้
}
// โทเคนแอดมินตอน "เข้าใช้ในฐานะ" ก็แยกตามแท็บเช่นกัน
const getAdminToken = () => tabStore.get(ADMIN_TOKEN_KEY);
const setAdminToken = (v) => (v ? tabStore.set(ADMIN_TOKEN_KEY, v) : tabStore.del(ADMIN_TOKEN_KEY));

async function api(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }
  let res;
  try {
    res = await fetch(path, { method, headers, body: payload });
  } catch {
    throw Object.assign(new Error(t("serverDown")), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token && path !== "/api/auth/login") setToken(null); // โทเคนหมดอายุ
  if (!res.ok) throw Object.assign(new Error(data.error || `Error ${res.status}`), { status: res.status, code: data.code, reason: data.reason });
  return data;
}

// ---------- โหลดสถานะทั้งหมดจากเซิร์ฟเวอร์ ----------
async function loadState() {
  const s = await api("/api/state");
  me = s.me || 0;
  TAGS = s.tags;
  // จัดรูปแบบให้ตรงกับโค้ดหน้าเว็บ: carts/cartOpts แยกตาม id โปรไฟล์ (ผู้เยี่ยมชมไม่มีตะกร้า ต้องเข้าสู่ระบบก่อนซื้อ)
  s.carts = { [me]: me ? s.cart : [] };
  s.cartOpts = { [me]: me ? s.cartOpts : {} };
  // ชื่อผลงาน / คำอธิบาย / ชื่อ / แนะนำตัว: อ่านแล้วได้ภาษาที่ผู้ชมเลือก · ต้นฉบับอยู่ใน title0, desc0, name0, bio0 (ใช้ในฟอร์มแก้ไข)
  const localize = (obj, field, trField, key) => {
    const orig = obj[field];
    obj[field + "0"] = orig;
    Object.defineProperty(obj, field, { get: () => pickLang(orig, obj[trField], key), enumerable: true, configurable: true });
  };
  for (const a of s.artworks) { localize(a, "title", "titleTr", "a" + a.id); localize(a, "desc", "descTr", "a" + a.id); }
  for (const u of s.users) localize(u, "name", "nameTr", "u" + u.id);
  for (const [id, p] of Object.entries(s.profiles)) { localize(p, "bio", "bioTr", "u" + id); localize(p, "city", "cityTr", "u" + id); }
  db = s;
}
async function refresh() {
  await loadState();
  render();
}

// ---------- รูปส่วนตัว: โหลดด้วยโทเคนแล้วแสดงเป็น blob ----------
const privCache = new Map();
function hydratePrivateImages() {
  document.querySelectorAll("img[data-psrc]").forEach(async (img) => {
    const src = img.dataset.psrc;
    if (!privCache.has(src)) {
      privCache.set(src, fetch(src, { headers: { Authorization: `Bearer ${getToken()}` } })
        .then((r) => (r.ok ? r.blob() : null)).then((b) => (b ? URL.createObjectURL(b) : null)).catch(() => null));
    }
    const url = await privCache.get(src);
    if (url) img.src = url;
  });
}

// ---------- อัปโหลดรูปเดี่ยว (รูปโปรไฟล์ / รูปปก) ----------
async function uploadImage(path, field, blob, okMsg) {
  const fd = new FormData();
  fd.append(field, blob, field + ".jpg");
  try { await api(path, { method: "PUT", form: fd }); toast(okMsg); await refresh(); }
  catch (err) { toast(err.message, true); }
}
// data URL (จากการย่อรูปในเบราว์เซอร์) -> Blob สำหรับอัปโหลด
async function dataUrlToBlob(dataUrl) {
  return (await fetch(dataUrl)).blob();
}

// ---------- ดาวน์โหลดไฟล์ผลงานดิจิทัลที่ซื้อแล้ว ----------
async function downloadArt(orderId, art) {
  const res = await fetch(`/api/orders/${orderId}/items/${art.id}/file`, { headers: { Authorization: `Bearer ${getToken()}` } });
  if (!res.ok) return toast((await res.json().catch(() => ({}))).error || "Download failed", true);
  const blob = await res.blob();
  const name = (res.headers.get("Content-Disposition") || "").match(/filename\*?=(?:UTF-8'')?"?([^";]+)/i);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name ? decodeURIComponent(name[1]) : `${art.title}.png`;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
