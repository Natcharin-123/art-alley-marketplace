// =====================================================================
// pages/explore.js — สำรวจผลงาน (ค้นหา + ตัวกรอง)
// =====================================================================
pages.explore = () => {
  return `<div class="wrap page">${head("", t("exploreTitle"), t("exploreLead"))}
    <div class="sbar" role="search">
      <button type="button" class="sbar-filt" id="ftog" aria-controls="fwrap" aria-expanded="false">${icon("menu")}<span>${t("filters")}</span></button>
      <input type="search" id="fq" name="q" form="filters" placeholder="${t("searchPh")}" aria-label="${t("search")}" autocomplete="off">
      <button type="button" class="sbar-x hide" id="fqx" aria-label="${t("clearSearch")}">✕</button>
      <button type="button" class="sbar-go" id="fgo" aria-label="${t("search")}">${icon("search")}</button>
    </div>
    <div class="side nofilt" id="fside" style="margin-top:1.6rem">
      <div id="fwrap" class="hide"><form id="filters">
        <div class="field"><label class="f">${t("artworkFormat")}</label><div class="chips">${[["digital", "fmtFile"], ["physical", "fmtItem"], ["both", "fmtBoth"]].map(([v, k]) => `<label class="chip"><input type="radio" name="fmt" value="${v}">${t(k)}</label>`).join("")}</div></div>
        <div class="field"><label class="f">${t("artType")}</label><div class="chips">${chips(tagsOf("art_type"), "atype")}</div></div>
        <div class="field"><label class="f">${t("artStyle")}</label><div class="chips">${chips(tagsOf("style"), "tag")}</div></div>
        <div class="field"><label class="f">${t("mediumTech")}</label><div class="chips">${chips(tagsOf("medium"), "medium")}</div></div>
        <div class="field"><label class="f">${t("subject")}</label>${subjectPicker("subj")}</div>
        <div class="field"><label class="f">${t("budget")}</label><div class="two" style="gap:.5rem"><input type="number" name="min" min="0" placeholder="${t("min")}" aria-label="${t("min")}"><input type="number" name="max" min="0" placeholder="${t("max")}" aria-label="${t("max")}"></div></div>
        <div class="field"><label class="f">${t("availStatus")}</label><div class="chips">${[["available", "avOnly"], ["avres", "avRes"], ["all", "avAll"]].map(([v, k]) => `<label class="chip"><input type="radio" name="avail" value="${v}" ${v === "all" ? "checked" : ""}>${t(k)}</label>`).join("")}</div></div>
        <button type="reset" class="btn line full">${t("resetFilters")}</button>
      </form></div>
      <div>
        <div class="row between" style="margin-bottom:1.2rem"><span class="muted" id="count"></span>
          <select id="sort" style="width:auto;min-width:200px" aria-label="sort"><option value="new">${t("newest")}</option><option value="lo">${t("priceLow")}</option><option value="hi">${t("priceHigh")}</option></select></div>
        <div id="results"></div>
      </div>
    </div></div>`;
};
// ค้นหา: ชื่อผลงาน ชื่อศิลปิน และชื่อแท็ก (ไทย/อังกฤษ)
const haystack = (a) => [a.title0, a.titleTr, user(a.artist).name0, user(a.artist).nameTr, ...a.tags.map((x) => tagById(x).en + " " + tagById(x).th)].join(" ").toLowerCase();
// ประเภทงาน: ใช้แท็กที่ศิลปินเลือก ถ้ายังไม่ได้เลือก ใช้ประเภทจริงของผลงาน (ดิจิทัล = ศิลปะดิจิทัล, วาดมือ = ศิลปะดั้งเดิม)
const artTypes = (a) => {
  const own = a.tags.filter((x) => tagById(x).cat === "art_type");
  return own.length ? own : [tagIdBySlug(a.format === "digital" ? "digital-art" : "traditional-art")];
};
// หัวข้อ: เลือกหัวข้อหลักอย่างเดียว = หัวข้อนั้นหรือหัวข้อย่อยใดก็ได้ · เลือกหัวข้อย่อยด้วย = เฉพาะหัวข้อย่อยที่เลือก · หลายหัวข้อ = ตรงหัวข้อใดก็ได้
const subjectMatch = (a, subj) => !subj.length || subj.filter((x) => !tagById(x).parent).some((m) => {
  const picked = subj.filter((x) => tagById(x).parent === m);
  return (picked.length ? picked : [m, ...subsOf(m).map((s) => s.id)]).some((x) => a.tags.includes(x));
});
pages.explore.after = (sub) => {
  const f = $("#filters"), q = $("#fq");
  // ปุ่มตัวกรองข้างช่องค้นหา: เปิด/ปิดแผงตัวกรอง (จอใหญ่เปิดไว้ตั้งแต่แรก จอมือถือปิดไว้)
  const showFilters = (open) => {
    $("#fwrap").classList.toggle("hide", !open); $("#fside").classList.toggle("nofilt", !open);
    $("#ftog").setAttribute("aria-expanded", open);
  };
  // ลิงก์จาก "ค้นหาที่เกี่ยวข้อง": เลือกตัวกรองนั้นไว้ให้
  // หลายตัวกรองต่อกันด้วย "+" ได้ เช่น #/explore/t-18+t-10 (จากเส้นทางนำทางด้านบนหน้าผลงาน)
  const tokens = String(sub || "").split("+").filter(Boolean);
  let preset = false;
  for (const tok of tokens) {
    const mt = /^t-(\d+)$/.exec(tok), mf = /^f-(digital|physical)$/.exec(tok);
    if (mf) { f.querySelector(`input[name=fmt][value=${mf[1]}]`).checked = true; preset = true; }
    if (!mt) continue;
    preset = true;
    const tg = tagById(+mt[1]), name = { style: "tag", medium: "medium", art_type: "atype", subject: "subj" }[tg.cat];
    const box = name && f.querySelector(`input[name="${name}"][value="${tg.id}"]`);
    if (box) box.checked = true;
    if (box && tg.parent) {
      const p = f.querySelector(`input[name=subj][value="${tg.parent}"]`); if (p) p.checked = true;
      $(`#subs-subj-${tg.parent}`)?.classList.remove("hide");
      const tog = $(`.subj-tog[data-subj="${tg.parent}"]`); if (tog) { tog.setAttribute("aria-expanded", true); tog.innerHTML = icon("up"); }
    }
  }
  showFilters(innerWidth > 860 || preset);
  $("#ftog").addEventListener("click", () => showFilters($("#fwrap").classList.contains("hide")));
  const run = () => {
    const qs = q.value.trim().toLowerCase(), need = checked(f, "tag"), types = checked(f, "atype"), meds = checked(f, "medium"), subj = checked(f, "subj");
    const fmt = f.querySelector("input[name=fmt]:checked")?.value || "";
    const min = f.min.value === "" ? null : +f.min.value, max = f.max.value === "" ? null : +f.max.value;
    const all = db.artworks.filter(visible);
    const av = f.querySelector("input[name=avail]:checked")?.value || "all";
    // ตัวกรองอื่นทั้งหมดก่อน แล้วค่อยกรองสถานะ เพื่อให้นับ "พร้อมขาย / ทั้งหมด" ได้ถูก
    const base = all.filter((a) => (!qs || haystack(a).includes(qs)) && need.every((x) => a.tags.includes(x)) && (!types.length || artTypes(a).some((x) => types.includes(x)))
      && (!meds.length || meds.some((x) => a.tags.includes(x))) && subjectMatch(a, subj)
      && (fmt !== "digital" && fmt !== "physical" || a.format === fmt) && (min == null || eff(a) >= min) && (max == null || eff(a) <= max));
    const n = { available: 0, reserved: 0, paused: 0, sold: 0, portfolio: 0 };
    base.forEach((a) => n[saleStatus(a)]++);
    const list = base.filter((a) => av === "all" || saleStatus(a) === "available" || (av === "avres" && saleStatus(a) === "reserved"));
    // เรียงตามสถานะก่อน (พร้อมขาย → ติดจอง → ขายแล้ว → ผลงานโชว์) แล้วค่อยเรียงตามที่เลือกในแต่ละกลุ่ม
    const s = $("#sort").value;
    list.sort((a, b) => STATUS_RANK[saleStatus(a)] - STATUS_RANK[saleStatus(b)] || (s === "lo" ? eff(a) - eff(b) : s === "hi" ? eff(b) - eff(a) : b.created - a.created));
    $("#count").textContent = av === "available" ? t("cntAvail", { n: n.available, t: base.length })
      : av === "avres" ? t("cntAvRes", { n: n.available + n.reserved, t: base.length })
      : t("cntAll", { t: base.length, a: n.available, r: n.reserved, s: n.sold }) + (n.paused ? t("cntPaused", { n: n.paused }) : "");
    $("#fqx").classList.toggle("hide", !q.value);
    $("#results").innerHTML = list.length ? `<div class="works">${list.map(workCard).join("")}</div>` : `<div class="empty">${t("noMatch")}</div>`;
  };
  f.addEventListener("input", run);
  q.addEventListener("input", run); // ช่องค้นหาอยู่นอกฟอร์ม (form="filters" ทำให้ปุ่มรีเซ็ตล้างช่องนี้ด้วย)
  q.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); run(); } });
  $("#fqx").addEventListener("click", () => { q.value = ""; run(); q.focus(); });
  $("#fgo").addEventListener("click", () => { run(); $("#results").scrollIntoView({ behavior: "smooth", block: "start" }); });
  f.addEventListener("change", run); // หลังเลือกหัวข้อย่อย ระบบติ๊กหัวข้อหลักให้ (ตอน change) จึงคำนวณใหม่อีกรอบ
  f.addEventListener("reset", () => setTimeout(run));
  f.addEventListener("submit", (e) => e.preventDefault());
  $("#sort").addEventListener("change", run);
  run();
};
