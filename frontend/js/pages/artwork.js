// =====================================================================
// pages/artwork.js — หน้าสินค้า: แกลเลอรีหลายรูป กล่องซื้อ รีวิว แท็บรายละเอียด
// =====================================================================
let pending = { opt: "", note: "", qty: 1 }, galleryIdx = 0, galleryFor = 0, descOpen = false, noteOpen = false, rvFilter = "all", rvSort = "suggested", rvAll = false, ptab = "about", qaAll = false;
pages.artwork = (id) => {
  const a = artwork(+id), u = meU();
  if (!a || (!visible(a) && !(u && (u.id === a.artist || u.role === "admin")))) return notFound();
  if (galleryFor !== a.id) { galleryFor = a.id; pending = { opt: "", note: "", qty: 1 }; galleryIdx = 0; descOpen = false; noteOpen = false; rvFilter = "all"; rvSort = "suggested"; rvAll = false; ptab = "about"; qaAll = false; }
  const ar = artistInfo(a.artist), mine = u && u.id === a.artist;
  const fav = u && db.favorites.some(([x, y]) => x === u.id && y === a.id);
  const favN = a.favCount;
  const sale = a.purpose === "for_sale", inCart = cart().includes(a.id);
  const gal = gallery(a), gi = Math.min(galleryIdx, gal.length - 1);
  const carts = a.inCarts;
  const od = optionDef(a), co = cartOpt(a);
  const comments = db.comments.filter((c) => c.art === a.id).sort((x, y) => y.at - x.at);

  // ---------- buy box ----------
  let action = "";
  if (mine) action = `<p class="sm muted">${t("ownArt")}</p><a class="btn big full" href="#/artwork-form/${a.id}">${t("editArtwork")}</a>`;
  else if (!sale) action = `<span class="pill">${t("portfolioNote")}</span>${ar.open && canBuy(u) && !ar.suspended ? `<p class="sm" style="margin:1rem 0 .6rem">${t("portfolioCta")}</p><a class="btn big" href="#/commission-new/${ar.id}/${a.tags.join(",")}">${t("commissionMe")}</a>` : ""}`;
  else if (saleStatus(a) === "sold") action = `<span class="pill bad">${t("sold")}</span><p class="sm muted" style="margin:.8rem 0">${t("soldNote")}</p>
    ${ar.open && canBuy(u) && !ar.suspended ? `<a class="btn big full" href="#/commission-new/${ar.id}/${a.tags.join(",")}">${t("commissionThisArtist")}</a>` : `<a class="btn big line full" href="#/artist/${ar.id}">${t("viewArtist")}</a>`}`;
  else if (saleStatus(a) === "paused") action = `<span class="pill">${t("paused")}</span><p class="sm muted" style="margin:.8rem 0">${t("pausedNote")}</p>
    ${ar.open && canBuy(u) && !ar.suspended ? `<a class="btn big full" href="#/commission-new/${ar.id}/${a.tags.join(",")}">${t("commissionThisArtist")}</a>` : `<a class="btn big line full" href="#/artist/${ar.id}">${t("viewArtist")}</a>`}`;
  else if (saleStatus(a) === "reserved") action = `<span class="pill warn">${t("reserved")}</span><p class="sm muted" style="margin:.8rem 0 0">${t("reservedNote")}</p>`;
  else if (!canBuy(u)) action = `<span class="pill">${t("customerOnlyShort")}</span>`;
  else {
    const cur = String(inCart ? co.opt : pending.opt);
    const picked = cur.startsWith("c:") ? cur.slice(2).split("-") : [];
    action = `
    ${customOpts(a) ? customOpts(a).map((g, gi) => `<div class="field"><label class="f" for="copt${gi}">${esc(g.name)}</label>
      <select id="copt${gi}" data-copt data-name="${esc(g.name)}" data-id="${a.id}">${inCart ? "" : `<option value="">${t("selectOption")}</option>`}${g.choices.map((c, ci) => `<option value="${ci}" ${picked[gi] === String(ci) ? "selected" : ""}>${esc(c.label)}${c.add ? ` (+${baht(c.add)})` : ""}</option>`).join("")}</select></div>`).join("")
    : `<div class="field"><label class="f" for="popt">${t(od.key)}</label>
      <select id="popt" data-act="pick-opt" data-id="${a.id}">${inCart ? "" : `<option value="">${t("selectOption")}</option>`}${od.choices.map(([v, , label]) => `<option value="${v}" ${cur === v ? "selected" : ""}>${label()}</option>`).join("")}</select></div>`}
    ${a.format === "physical" ? `<div class="field" style="margin-top:.8rem"><label class="f" for="pqty">${t("quantity")}</label>
      <select id="pqty" data-act="pick-qty" data-id="${a.id}" ${maxQty(a) > 1 ? "" : "disabled"}>${Array.from({ length: Math.max(1, maxQty(a)) }, (_, i) => `<option value="${i + 1}" ${(inCart ? cartQty(a) : pending.qty) === i + 1 ? "selected" : ""}>${i + 1}</option>`).join("")}</select>
      <div class="hint">${maxQty(a) > 1 ? t("stockLeft", { n: maxQty(a) }) : t("oneOfAKind")}</div></div>` : ""}
    ${inCart ? `<div class="stack"><span class="pill ok">✓ ${t("inCart")}</span><a class="btn big" href="#/cart">${t("viewCart")}</a></div>`
      : `<div class="stack"><button class="btn big" data-act="add-cart" data-id="${a.id}">${t("addToCart")}</button><button class="btn line full" data-act="buy-now" data-id="${a.id}">${t("buyNow")}</button></div>`}
    ${u ? "" : `<p class="xs muted" style="margin:.8rem 0 0">🔒 ${t("loginToBuyHint")}</p>`}`;
  }
  const sh = shipOf(a.artist);
  const dayStr = (d) => new Date(Date.now() + d * 864e5).toLocaleDateString(locale(), { day: "numeric", month: "short" });
  const arrive = dayStr(sh.prep + sh.min) + "–" + dayStr(sh.prep + sh.max);
  const shipRows = (withArrive) => `<div><b>${t("returnsL")}</b><span>${a.format === "physical" ? (sh.returns ? t("returnsPhys", { n: sh.returns }) : t("noReturns")) : t("returnsDig")}</span></div>
      <div><b>${t("costToShip")}</b><span>${a.format === "physical" ? (sh.fee ? t("shipTH", { p: baht(sh.fee) }) : t("freeShip")) : t("noShip")}</span></div>
      ${a.format === "physical" ? `<div><b>${t("prepTime")}</b><span>${t("prepDays", { n: sh.prep })} · ${t("transit", { a: sh.min, b: sh.max })}</span></div>${withArrive ? `<div><b>${t("arrives")}</b><span>${arrive}</span></div>` : ""}<div><b>${t("shipsFromL")}</b><span>${esc(ar.city)}</span></div>` : ""}`;
  const buybox = `<aside class="buybox">
    ${sale && carts ? `<div class="hot">${carts >= 20 ? t("inCartsMany") : t("inCarts", { n: carts })}</div>` : ""}
    ${sale ? `<div class="row" style="gap:.2rem;align-items:baseline"><span class="now">${baht(eff(a))}${a.format === "physical" ? "" : ""}</span>${a.sale ? `<s>${baht(a.price)}</s>` : ""}</div>
      ${a.sale ? `<div class="deal">${t("offPct", { n: a.sale })} · ${t("limitedSale")}</div>` : ""}<div class="xs muted" style="margin-bottom:1.1rem">${t("taxIncl")}</div>` : ""}
    ${action}
    ${sale ? `<h3 style="margin:1.5rem 0 0">${t("policies")}</h3><div class="policy">
      ${shipRows(true)}</div>` : ""}
  </aside>`;

  // ---------- reviews ----------
  const all = db.artReviews.filter((r) => r.art === a.id);
  const avg = all.length ? all.reduce((x, r) => x + r.rating, 0) / all.length : 0;
  const sub = (cat) => { const l = all.filter((r) => r.cats.includes(cat)); return (l.length ? l.reduce((x, r) => x + r.rating, 0) / l.length : avg).toFixed(1); };
  const rec = all.length ? Math.round((all.filter((r) => r.rating >= 4).length / all.length) * 100) : 0;
  const cats = ["appearance", "quality", "shipping", "description", "service", "value"].map((c) => [c, all.filter((r) => r.cats.includes(c)).length]).filter(([, n]) => n);
  let list = all.filter((r) => rvFilter === "all" || r.cats.includes(rvFilter));
  list.sort((x, y) => rvSort === "newest" ? y.at - x.at : rvSort === "high" ? y.rating - x.rating || y.at - x.at : rvSort === "low" ? x.rating - y.rating : (y.photo ? 1 : 0) - (x.photo ? 1 : 0) || y.at - x.at);
  const shown = rvAll ? list : list.slice(0, 3);
  const photos = all.filter((r) => r.photo);
  const bought = u && db.orders.some((o) => o.buyer === u.id && o.status === "completed" && o.items.some((i) => i.art === a.id));
  const reviewed = u && all.some((r) => r.by === u.id);
  const reviewsSec = `<section class="sec" id="reviews"><h2>${t("reviewsFor")}</h2>
    ${all.length ? `<div class="says"><b style="font-weight:600">${t("buyersSay")}</b>${cats.slice(0, 5).map(([c]) => `<span>${t("rc_" + c)}</span>`).join("")}</div>
    <div class="rv-head">
      <div class="rv-big">${avg.toFixed(1)} <span class="stars" style="font-size:1.6rem">★</span><div class="xs muted" style="line-height:1.3"><u>${t("itemAvg")}</u><br>(${t("nReviews", { n: all.length })})</div></div>
      ${["quality", "shipping", "service"].map((c) => `<div class="score"><span class="ring">${sub(c)}</span>${t("sc_" + c)}</div>`).join("")}
      <div class="score"><span class="ring">${rec}%</span>${t("sc_recommend")}</div>
    </div>
    <div class="row between" style="gap:.8rem">
      <div class="chiprow"><button data-act="rv-filter" data-v="all" class="${rvFilter === "all" ? "on" : ""}">${t("allReviews")} (${all.length})</button>${cats.map(([c, n]) => `<button data-act="rv-filter" data-v="${c}" class="${rvFilter === c ? "on" : ""}">${t("rc_" + c)} (${n})</button>`).join("")}</div>
      <select data-act="rv-sort" style="width:auto;min-width:170px" aria-label="sort">${[["suggested", "sortSuggested"], ["newest", "sortNewest"], ["high", "sortHigh"], ["low", "sortLow"]].map(([v, k]) => `<option value="${v}" ${rvSort === v ? "selected" : ""}>${t(k)}</option>`).join("")}</select>
    </div>
    <div>${shown.map((r) => { const who = r.by ? user(r.by) : { id: r.id, name: r.name, avatar: null };
      return `<div class="rv"><div><span class="stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span> <b>${r.rating}</b><span class="badge">${t("thisItem")}</span>
        <p style="margin:.35rem 0 0">${esc(r.body)}</p>${r.photo ? `<img src="${r.photo}" alt="">` : ""}</div>
        <div class="who">${av(who, "xs")}<b>${esc(who.name)}</b><span class="muted">| ${new Date(r.at).toLocaleDateString(locale(), { day: "numeric", month: "short", year: "numeric" })}</span></div></div>`; }).join("")}</div>
    ${list.length > 3 ? `<div style="text-align:center;margin-top:1.2rem"><button class="btn line" data-act="rv-all">${rvAll ? t("viewLess") : t("viewAllReviews", { n: list.length })}</button></div>` : ""}
    ${photos.length ? `<h3 style="margin:2rem 0 .8rem">${t("photosFromReviews")}</h3><div class="rphotos">${photos.map((r) => `<img src="${r.photo}" alt="">`).join("")}</div>` : ""}`
    : `<p class="muted">${t("noItemReviews")}</p>`}
    ${bought && !reviewed ? `<form class="card" data-form="art-review" data-id="${a.id}" style="margin-top:1.5rem;max-width:640px"><h3>${t("writeReview")}</h3><p class="sm muted">${t("youBought")}</p>
      <div class="rate">${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="rating" id="ar${n}" value="${n}"><label for="ar${n}" title="${n}">★</label>`).join("")}</div>
      <textarea name="body" placeholder="${t("reviewPh")}" style="margin:.6rem 0"></textarea>
      <div class="field"><label class="f">${t("reviewTopics")}</label><div class="chips">${["appearance", "quality", "shipping", "description", "service", "value"].map((c) => `<label class="chip"><input type="checkbox" name="cat" value="${c}">${t("rc_" + c)}</label>`).join("")}</div></div>
      <div class="field"><label class="f" for="arp">${t("addPhoto")}</label><input type="file" id="arp" name="photo" accept="image/*"></div>
      <button class="btn">${t("postReview")}</button></form>` : ""}
  </section>`;

  const more = ar.arts.filter((x) => x.id !== a.id).slice(0, 4);
  const following = u && db.follows.some(([f, x]) => f === u.id && x === ar.id);
  // จุดเด่นของศิลปิน — ใช้ข้อมูลจริงเท่านั้น
  const perks = [
    ar.open && !ar.suspended && ["🎨", t("pkOpen"), t("pkOpenSub", { p: baht(ar.min) })],
    a.format === "physical" ? ["📦", t("pkShip", { n: sh.prep }), ar.city ? t("pkShipSub", { c: esc(ar.city) }) : ""] : ["⬇", t("pkDig"), t("pkDigSub")],
    ar.rating >= 4.5 && ["⭐", t("pkRated"), t("pkRatedSub", { r: ar.rating })],
  ].filter(Boolean);
  // คุณอาจชอบ: ผลงานของศิลปินคนอื่นที่มีแท็กตรงกันมากที่สุด (พร้อมขายมาก่อน) แล้วเติมด้วยผลงานล่าสุดให้ครบ
  const others = db.artworks.filter((x) => visible(x) && x.id !== a.id && x.artist !== a.artist);
  const score = (x) => x.tags.filter((g) => a.tags.includes(g)).length * 2 + (x.format === a.format ? 1 : 0) + (saleStatus(x) === "available" ? 0.5 : 0);
  const byScore = others.map((x) => [x, score(x)]).sort((p, q) => q[1] - p[1] || q[0].created - p[0].created).map((p) => p[0]);
  const related = byScore.slice(0, 4);
  // ค้นหาที่เกี่ยวข้อง: แท็กของผลงานนี้ + รูปแบบผลงาน → เปิดหน้าสำรวจพร้อมตัวกรองนั้น
  const catOrder = { subject: 0, style: 1, medium: 2, art_type: 3 };
  // รูปประกอบแต่ละช่อง: ใช้ผลงานที่ตรงเงื่อนไขและยังไม่ถูกใช้ในช่องอื่น (ให้รูปไม่ซ้ำกัน)
  const usedImg = new Set();
  const thumbFor = (has) => {
    const pool = db.artworks.filter((x) => visible(x) && has(x));
    const x = pool.find((y) => y.id !== a.id && !usedImg.has(y.id)) || pool.find((y) => !usedImg.has(y.id)) || pool[0] || a;
    usedImg.add(x.id);
    return x.img;
  };
  // แท็กของผลงาน + หัวข้อหลักของหัวข้อย่อย + ประเภทงาน (ดิจิทัล/ดั้งเดิม ตามแท็กหรือรูปแบบจริง) — ไม่ซ้ำกัน
  const relTags = [...new Set([...a.tags, ...a.tags.map((g) => tagById(g).parent).filter(Boolean), ...artTypes(a)])].map(tagById).filter((g) => g.id);
  const subtreeOf = (g) => [g.id, ...subsOf(g.id).map((s) => s.id)];
  const searches = [
    ...relTags.sort((p, q) => catOrder[p.cat] - catOrder[q.cat] || (p.parent ? 1 : 0) - (q.parent ? 1 : 0)).map((g) => [`#/explore/t-${g.id}`, g[lang],
      thumbFor(g.cat === "art_type" ? (x) => artTypes(x).includes(g.id) : (x) => subtreeOf(g).some((id) => x.tags.includes(id)))]),
    [`#/explore/f-${a.format}`, t(a.format === "physical" ? "fmtItem" : "fmtFile"), thumbFor((x) => x.format === a.format)],
    [`#/artist/${ar.id}`, ar.name, ar.avatar || thumbFor((x) => x.artist === ar.id)],
  ].slice(0, 8);
  // เส้นทางนำทาง: หน้าแรก › สำรวจผลงาน › ประเภทงาน › หัวข้อหลัก › หัวข้อย่อย (แต่ละขั้นเปิดหน้าสำรวจพร้อมตัวกรองสะสม)
  const typeTag = tagById(artTypes(a)[0]);
  const subjTag = a.tags.map(tagById).find((g) => g.cat === "subject");
  const mainSubj = subjTag && (subjTag.parent ? tagById(subjTag.parent) : subjTag);
  const crumbs = [["#/", t("home")], ["#/explore", t("explore")]];
  if (typeTag.id) crumbs.push([`#/explore/t-${typeTag.id}`, typeTag[lang]]);
  const base = typeTag.id ? `t-${typeTag.id}+` : "";
  if (mainSubj) crumbs.push([`#/explore/${base}t-${mainSubj.id}`, mainSubj[lang]]);
  if (subjTag && subjTag.parent) crumbs.push([`#/explore/${base}t-${subjTag.id}`, subjTag[lang]]);
  return `<div class="wrap page">
    <div class="crumb-row">
      <a href="#/explore" class="btn line" style="font-size:1rem;padding:.75rem 1.5rem">← ${t("backExplore")}</a>
      <nav class="crumbs" aria-label="${t("breadcrumb")}"><ol>${crumbs.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("")}</ol></nav>
    </div>
    ${a.hidden ? `<div class="note bad">${t("hiddenByAdmin")}</div>` : ""}${a.status !== "published" ? `<div class="note">${t("notPublished")}</div>` : ""}
    <div class="product">
      <div>
        <div class="gallery" ${gal.length < 2 ? 'style="grid-template-columns:1fr"' : ""}>
          <div class="thumbs" ${gal.length < 2 ? 'style="display:none"' : ""}>${gal.map(([src, k], i) => `<button data-act="gal" data-v="${i}" class="${i === gi ? "on" : ""}" aria-label="${galCap(k, i)}"><img src="${src}" alt=""></button>`).join("")}</div>
          <div class="stage ${saleStatus(a) === "sold" ? "is-sold" : ""}">
            <img src="${gal[gi][0]}" alt="${esc(a.title)} — ${galCap(gal[gi][1], gi)}">
            ${a.best ? `<span class="best">🏅 ${t("bestseller")}</span>` : ""}
            ${canBuy(u) && !(u && u.id === a.artist) ? `<button class="heart" data-act="fav" data-id="${a.id}" aria-pressed="${!!fav}" aria-label="${t(fav ? "savedOn" : "saveIt")}">${icon("heart")}</button>` : ""}
            ${gal.length > 1 ? `<button class="nav-arrow prev" data-act="gal" data-v="${(gi - 1 + gal.length) % gal.length}" aria-label="${t("prevImg")}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg></button>` : ""}
            ${gal.length > 1 ? `<button class="nav-arrow next" data-act="gal" data-v="${(gi + 1) % gal.length}" aria-label="${t("nextImg")}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg></button>` : ""}
            <span class="cap">${gi + 1} / ${gal.length}${gal[gi][1] ? " · " + t(gal[gi][1]) : ""}</span>
          </div>
        </div>
        ${!mine ? `<div style="text-align:right;margin-top:.8rem"><details class="box" style="display:inline-block;text-align:left;max-width:420px"><summary class="sm">⚑ ${t("reportItem")}</summary><form data-form="report" data-id="${a.id}" style="margin-top:.8rem">
          <div class="field"><select name="reason" required aria-label="${t("reason")}"><option value="">${t("reason")}</option>${["inappropriate", "copyright", "spam", "other"].map((k) => `<option value="${k}">${t("r_" + k)}</option>`).join("")}</select></div>
          <div class="field"><textarea name="details" placeholder="${t("details")}" style="min-height:60px"></textarea></div><button class="btn bad s">${t("sendReport")}</button></form></details></div>` : ""}
      </div>
      <div class="pinfo stack">
        <div><h1 class="ptitle">${esc(a.title)}</h1>${origToggle(["a" + a.id, "u" + ar.id], [[a.title0, a.titleTr], [a.desc0, a.descTr], [ar.name0, ar.nameTr], [ar.bio0, ar.bioTr], [ar.city0, ar.cityTr]])}
          <div class="seller-line">${av(ar, "xs")}<a href="#/artist/${ar.id}">${esc(ar.name)}</a>${ar.rating ? `<span class="stars">${"★".repeat(Math.round(ar.rating))}</span>` : ""}
            ${!mine ? `<button class="btn line s" data-act="contact" data-id="${ar.id}" data-art="${a.id}">✉ ${t("messageArtist")}</button>` : ""}
            ${!mine && canBuy(u) ? `<button class="btn line s" data-act="follow" data-id="${ar.id}">${db.follows.some(([f, x]) => f === u?.id && x === ar.id) ? "✓ " + t("following") : "+ " + t("follow")}</button>` : ""}</div></div>
        <div><h3>${t("highlights")}</h3><ul class="hl">${a.format === "physical" ? `<li>${t("hl_handmade")}</li><li>${t("hl_original")}</li>` : `<li>${t("hl_digital")}</li><li>${t("hl_instant")}</li>`}<li>${a.tags.map(tn).join(" · ")}</li></ul></div>
        <div><h3>${t("sellerDesc")}</h3><p class="${descOpen ? "" : "clamp"}" style="white-space:pre-line">${esc(a.desc)}\n\n${esc(ar.bio)}</p>
          <button class="btn line s" data-act="desc-toggle">${descOpen ? t("viewLess") : t("viewMore")}</button></div>
        ${!mine && ar.open && canBuy(u) ? `<a href="#/commission-new/${ar.id}/${a.tags.join(",")}" class="sm">${t("commissionLike", { a: esc(ar.name) })} →</a>` : ""}
        <p class="xs muted" style="margin:0">♡ ${t("nSaved", { n: favN })}</p>
      </div>
      ${buybox}
    </div>
    ${reviewsSec}
    </div>
    <div class="ptabs"><div class="wrap">
      <div class="tabs">${[["about", "tabAbout"], ["shipping", "tabShipping"]].map(([k, l]) => `<button data-act="ptab" data-v="${k}" class="${ptab === k ? "on" : ""}">${t(l)}</button>`).join("")}</div>
      ${ptab === "about" ? `<div class="detail" style="grid-template-columns:1fr 1fr 1fr;gap:2rem">
        <img src="${a.img}" alt="" style="border-radius:16px;background:var(--surface);aspect-ratio:1;object-fit:cover;width:100%">
        <div><h2>${t("sellerDesc")}</h2><p class="sm" style="white-space:pre-line">${esc(a.desc)}\n\n${esc(ar.bio)}</p></div>
        <div><h2>${t("specs")}</h2><table class="specs"><tbody>
          <tr><td>${t("madeBy")}</td><td><a href="#/artist/${ar.id}">${esc(ar.name)}</a></td></tr><tr><td>${t("format")}</td><td>${t(a.format)}</td></tr>
          <tr><td>${t("styleTags")}</td><td>${a.tags.map(tn).join(", ")}</td></tr><tr><td>${t("listed")}</td><td>${fmtDate(a.created)}</td></tr><tr><td>${t("favoritesN")}</td><td>${favN}</td></tr>
        </tbody></table></div></div>`
      : `<div style="max-width:720px;margin:0 auto"><div class="policy" style="background:var(--surface)">
          ${shipRows(true)}</div>
          <p class="sm" style="margin-top:1rem">${a.format === "physical" ? t("shipPolicyPhys", { p: sh.prep, a: sh.min, b: sh.max }) : t("shipPolicyDig")}</p></div>`}
    </div></div>
    <div class="wrap">
      <section class="sec artist-card" aria-label="${esc(ar.name)}">
        <div class="ac-head">
          <a href="#/artist/${ar.id}" tabindex="-1" aria-hidden="true">${av(ar, "l")}</a>
          <div class="ac-info"><a class="ac-name" href="#/artist/${ar.id}">${esc(ar.name)}</a>
            <div class="sm muted">${ar.city ? esc(ar.city) + " · " : ""}${t("followers", { n: ar.followers })}</div>
            <div class="sm">${ar.rating ? `<span class="stars">★</span> ${ar.rating} · ` : ""}${t("acWorks", { n: ar.arts.length })}</div></div>
          ${!mine ? `<div class="ac-actions">${canBuy(u) ? `<button class="btn line s" data-act="follow" data-id="${ar.id}" aria-pressed="${!!following}">${following ? "✓ " + t("following") : "+ " + t("follow")}</button>` : ""}
            <button class="btn line s" data-act="contact" data-id="${ar.id}" data-art="${a.id}">✉ ${t("messageArtist")}</button></div>` : ""}
        </div>
        ${perks.length ? `<div class="ac-perks">${perks.map(([ic, h, d]) => `<div><span class="ac-ic" aria-hidden="true">${ic}</span><b>${h}</b><span class="muted">${d}</span></div>`).join("")}</div>` : `<hr class="ac-hr">`}

        <div class="ac-sec" id="qa">
          <div class="row between" style="margin-bottom:.8rem"><h2 style="margin:0">${t("questions")} (${comments.length})</h2>
            ${comments.length > 2 ? `<button class="btn line s" data-act="qa-all">${qaAll ? t("viewLess") : t("showAll")}</button>` : ""}</div>
          ${u ? `<form data-form="comment" data-id="${a.id}" class="row" style="align-items:flex-end;flex-wrap:nowrap;margin-bottom:.9rem"><textarea name="body" required placeholder="${t("writeComment")}" style="min-height:48px;flex:1" aria-label="${t("writeComment")}"></textarea><button class="btn">${t("send")}</button></form>`
            : `<p class="sm muted"><a href="#/login">${t("signIn")}</a> — ${t("signInTo")}</p>`}
          ${comments.length ? `<div class="qa-wrap"><div class="qa-track ${qaAll ? "all" : ""}" id="qa-track">${comments.map((c) => { const cu = user(c.by), del = u && (u.id === c.by || u.id === a.artist || u.role === "admin");
            return `<article class="qa-card"><p class="qa-body">${esc(c.body)}</p>
              <div class="qa-foot">${av(cu, "xs")}<b>${esc(cu.name)}</b>${c.by === a.artist ? `<span class="badge">${t("artistBadge")}</span>` : ""}<span class="muted">| ${when(c.at)}</span>
              ${del ? `<button class="plink xs qa-del" data-act="del-comment" data-id="${c.id}">${t("delete")}</button>` : ""}</div></article>`; }).join("")}</div>
            ${!qaAll && comments.length > 2 ? `<button class="qa-next" data-act="qa-scroll" aria-label="${t("scrollNext")}">›</button>` : ""}</div>`
            : `<p class="muted" style="margin:0">${t("noComments")}</p>`}
        </div>

        ${more.length ? `<div class="ac-sec"><div class="row between" style="margin-bottom:.8rem"><h3 style="margin:0">${t("moreFrom", { a: esc(ar.name) })}</h3><a class="sm" href="#/artist/${ar.id}">${t("visitShop")} →</a></div>
          <div class="minis">${more.map(miniCard).join("")}</div></div>` : ""}
      </section>

      ${related.length ? `<section class="sec"><div class="sec-h"><h2>${t("youMayLike")}</h2><a href="#/explore">${t("seeMore")} →</a></div><div class="works">${related.map(workCard).join("")}</div></section>` : ""}

      ${searches.length ? `<section class="sec"><h2>${t("relatedSearches")}</h2><div class="rel-tiles">${searches.map(([href, label, img]) => `<a class="rel-tile" href="${href}"><span class="rel-img">${img ? `<img src="${img}" alt="" loading="lazy">` : ""}</span><span class="rel-lbl">${esc(label)}</span></a>`).join("")}</div></section>` : ""}
    </div>`;
};
// การ์ดเล็กสำหรับ "ผลงานอื่นของศิลปิน" ในการ์ดศิลปิน
const miniCard = (x) => `<a class="mini" href="#/artwork/${x.id}"><span class="mini-img ${saleStatus(x) === "sold" ? "dim" : ""}"><img src="${x.img}" alt="" loading="lazy"></span>
  <span class="xs muted">${t(x.format)}</span><span class="mini-t">${esc(x.title)}</span>
  <span class="sm">${x.purpose === "for_sale" ? `<b>${baht(eff(x))}</b>${x.sale ? ` <s class="xs muted">${baht(x.price)}</s>` : ""}` : `<span class="muted">${t("portfolio")}</span>`}</span></a>`;
