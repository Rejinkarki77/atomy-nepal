/* Atomy Essence Nepal: cart, product rendering and page logic. No libraries. */
(function () {
  "use strict";

  const STORE = window.STORE || {};
  const PRODUCTS = window.PRODUCTS || [];
  const CATEGORIES = window.CATEGORIES || [];
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const I = window.I18N || { t: (k) => k, applyStatic() {}, setLang() {}, productText: (p, f) => p[f], lang: "en" };
  const NE = I.lang === "ne";

  /* ---------- Helpers ---------- */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (key, vars) => I.t(key, vars);
  const DEVANAGARI = "०१२३४५६७८९";
  const digits = (s) => (NE ? String(s).replace(/\d/g, (d) => DEVANAGARI[d]) : String(s));
  const num = (n) => digits(Number(n).toLocaleString("en-IN"));
  const money = (n) => t("money", { n: num(n) });
  const moneyEn = (n) => "NPR " + Number(n).toLocaleString("en-IN"); // WhatsApp messages stay in English
  const counted = (n, one, many) => (n === 1 ? t(one) : t(many, { n: num(n) }));
  const optionOf = (p, optId) => (p ? p.options.find((o) => o.id === optId) : undefined);
  const defaultOption = (p) => optionOf(p, p.defaultOption) || p.options[0];
  const img = (p, small) => `images/products/${p.image}${small ? "-400" : ""}.webp`;
  const productUrl = (p) => `product.html?id=${encodeURIComponent(p.id)}`;
  const onlyDigits = (s) => String(s || "").replace(/\D/g, "");
  const waNumber = () => onlyDigits(STORE.whatsapp);
  const waLink = (text, number) => `https://wa.me/${number || waNumber()}?text=${encodeURIComponent(text)}`;
  const ownerNumber = () => onlyDigits(STORE.ownerWhatsapp) || waNumber();
  const isHttps = (u) => /^https:\/\/[^\s"'<>]+$/i.test(String(u || ""));
  const reduceMotion = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const prettyPhone = (d) => (d.startsWith("977") ? `+977 ${d.slice(3)}` : `+${d}`);

  // Localised option text. Product and shade names stay as printed on the packs.
  const optName = (o) => (o.id === "full-set" ? t("opt.fullSet") : o.name);
  function optDetail(o) {
    if (!o.detail) return "";
    const m = /^(\d+) items$/.exec(o.detail);
    return m ? t("opt.items", { n: num(m[1]) }) : o.detail;
  }
  function optionLabel(p, o) {
    if (!o) return "";
    if (p.type === "single") return optDetail(o);
    if (p.type === "shade") return `${t("opt.shade")} ${o.name}`;
    return [optName(o), optDetail(o)].filter(Boolean).join(" · ");
  }
  // English version for the order message.
  function optionLabelEn(p, o) {
    if (!o) return "";
    if (p.type === "single") return o.detail || "";
    if (p.type === "shade") return `Shade ${o.name}`;
    return [o.name, o.detail].filter(Boolean).join(" · ");
  }
  const groupLabel = (p) => t("opt." + (p.optionLabel || "Option"));
  const catName = (c) => t("cat." + c.id);
  const catLine = (c) => t("catline." + c.id);

  // price 0 (or missing) = MRP not known yet: show "Price on request" and an "Ask price" WhatsApp link.
  const hasPrice = (o) => !!o && Number(o.price) > 0;
  const priceText = (o) => (hasPrice(o) ? money(o.price) : t("price.ask"));
  function askLink(p, o) {
    const label = optionLabelEn(p, o);
    return waLink(`Hello ${STORE.name}! What is the price of ${p.name}${label ? ` (${label})` : ""}?`);
  }

  /* ---------- Combo savings: a full set versus buying the same items one by one ---------- */

  function setInfo(p) {
    if (!p || p.type !== "set") return null;
    const full = p.options.find((o) => Array.isArray(o.includes));
    if (!full) return null;
    const items = full.includes.map((id) => optionOf(p, id)).filter(Boolean);
    const separate = items.reduce((s, o) => s + (Number(o.price) || 0), 0);
    const priced = hasPrice(full) && items.every(hasPrice);
    return { full, items, separate, saving: priced ? separate - full.price : 0 };
  }
  // Only shown when the set really is cheaper than its items bought separately.
  function savingFor(p, o) {
    const s = setInfo(p);
    return s && s.full === o && s.saving > 0 ? s : null;
  }
  function priceHTML(p, o, withSave) {
    if (!hasPrice(o)) return `<span class="price-ask">${esc(t("price.ask"))}</span>`;
    const s = savingFor(p, o);
    return `<span class="price-now">${money(o.price)}</span>` +
      (s ? `<s class="price-was"><span class="sr-only">${esc(t("price.sep"))}: </span>${money(s.separate)}</s>` : "") +
      (s && withSave ? `<span class="save-note">${esc(t("card.save", { amount: money(s.saving) }))}</span>` : "");
  }

  const ICON_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const ICON_CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z"/></svg>';
  const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
  const ICON_SHIELD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>';
  const ICON_STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  const ICON_CAMERA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  const ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.42-.08-.12-.28-.2-.57-.34zM12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88zm8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.42z"/></svg>';

  /* ---------- Storage (falls back to memory if the browser blocks it) ---------- */

  const memory = {};
  const storage = {
    get(key) {
      try { return window.localStorage.getItem(key); } catch (e) { return key in memory ? memory[key] : null; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); } catch (e) { memory[key] = value; }
    }
  };

  /* ---------- Cart ---------- */

  const CART_KEY = "aen-cart-v1";
  const MAX_QTY = 99;
  const clampQty = (q) => Math.max(1, Math.min(MAX_QTY, Math.floor(Number(q)) || 1));

  const cart = {
    items: [],
    load() {
      let raw;
      try { raw = JSON.parse(storage.get(CART_KEY) || "[]"); } catch (e) { raw = []; }
      const merged = [];
      (Array.isArray(raw) ? raw : []).forEach((it) => {
        if (!it || !optionOf(byId[it.id], it.opt)) return; // drop products that no longer exist
        const same = merged.find((m) => m.id === it.id && m.opt === it.opt);
        if (same) same.qty = clampQty(same.qty + clampQty(it.qty));
        else merged.push({ id: it.id, opt: it.opt, qty: clampQty(it.qty) });
      });
      this.items = merged;
    },
    save() {
      storage.set(CART_KEY, JSON.stringify(this.items));
      cartChanged();
    },
    find(id, opt) { return this.items.find((i) => i.id === id && i.opt === opt); },
    add(id, opt, qty) {
      if (!optionOf(byId[id], opt)) return;
      const line = this.find(id, opt);
      if (line) line.qty = clampQty(line.qty + qty);
      else this.items.push({ id, opt, qty: clampQty(qty) });
      this.save();
    },
    setQty(id, opt, qty) {
      const line = this.find(id, opt);
      if (!line) return;
      line.qty = clampQty(qty);
      this.save();
    },
    remove(id, opt) {
      this.items = this.items.filter((i) => !(i.id === id && i.opt === opt));
      this.save();
    },
    clear() { this.items = []; this.save(); },
    count() { return this.items.reduce((sum, i) => sum + i.qty, 0); },
    lines() {
      return this.items.map((i) => {
        const product = byId[i.id];
        const option = optionOf(product, i.opt);
        const s = savingFor(product, option);
        return { ...i, product, option, total: option.price * i.qty, saving: s ? s.saving * i.qty : 0 };
      });
    },
    total() { return this.lines().reduce((sum, l) => sum + l.total, 0); },
    savings() { return this.lines().reduce((sum, l) => sum + l.saving, 0); }
  };

  const changeListeners = [];
  function cartChanged() {
    const n = cart.count();
    $$("[data-cart-count]").forEach((el) => {
      el.textContent = digits(n > 99 ? "99+" : n);
      el.classList.toggle("is-empty", n === 0);
    });
    $$("[data-cart-link]").forEach((a) => a.setAttribute("aria-label", t("cart.label", { count: counted(n, "cart.item1", "cart.count") })));
    changeListeners.forEach((fn) => fn());
  }

  // Keep tabs in sync: adding in one tab updates the cart in another.
  window.addEventListener("storage", (e) => {
    if (e.key === CART_KEY) { cart.load(); cartChanged(); }
  });

  /* ---------- Live MRP from n8n ---------- */

  const MRP_CACHE_KEY = "aen-mrp-v1";
  const MRP_FRESH_FOR = 60 * 60 * 1000; // re-check n8n at most once an hour per visitor (keeps n8n runs low)

  function applyMrp(map) {
    if (!map || typeof map !== "object") return;
    PRODUCTS.forEach((p) => p.options.forEach((o) => {
      const v = Number(map[`${p.id}/${o.id}`]);
      if (Number.isFinite(v) && v > 0) o.price = v;
    }));
  }

  function fetchMrp(url) {
    return fetch(url, { headers: { Accept: "application/json" } })
      .then((res) => { if (!res.ok) throw new Error(`MRP feed HTTP ${res.status}`); return res.json(); })
      .then((data) => {
        if (!data || !data.mrp || !Object.keys(data.mrp).length) throw new Error("MRP feed empty");
        storage.set(MRP_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), mrp: data.mrp }));
        return data.mrp;
      });
  }

  // Products show straight away with the last known MRP (or the built-in list); fresh MRP from n8n is
  // fetched in the background and, if anything changed, the prices on the page update in place.
  let mrpCached = null;
  try { mrpCached = JSON.parse(storage.get(MRP_CACHE_KEY) || "null"); } catch (e) { mrpCached = null; }
  if (mrpCached && mrpCached.mrp) applyMrp(mrpCached.mrp);

  const priceRefreshers = [];
  const priceKey = () => PRODUCTS.map((p) => p.options.map((o) => o.price).join(",")).join(";");
  function repaintPrices() {
    priceRefreshers.forEach((fn) => { try { fn(); } catch (e) { /* keep going */ } });
    $$(".card[data-product]").forEach((c) => cardSetOption(c, c.dataset.opt));
    cartChanged();
  }
  function refreshMrp() {
    const url = STORE.mrpFeed;
    if (!url) return;
    if (mrpCached && mrpCached.mrp && Date.now() - mrpCached.savedAt < MRP_FRESH_FOR) return;
    fetchMrp(url).then((mrp) => {
      const before = priceKey();
      applyMrp(mrp);
      if (priceKey() !== before) repaintPrices();
    }).catch(() => { /* keep the prices already shown */ });
  }

  /* ---------- Toast, fly-to-cart, badge bump ---------- */

  let toastEl, toastTimer;
  function toast(html) {
    toastEl.innerHTML = html;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 4500);
  }

  function bumpBadge() {
    $$("[data-cart-count]").forEach((b) => {
      b.classList.remove("is-bump");
      void b.offsetWidth; // restart the animation
      b.classList.add("is-bump");
    });
  }

  // A small copy of the product photo arcs into the cart icon.
  function flyToCart(fromImg) {
    const target = $(".cart-link svg") || $(".cart-link");
    if (!fromImg || !target || reduceMotion() || typeof fromImg.animate !== "function") { bumpBadge(); return; }
    const a = fromImg.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > window.innerHeight) { bumpBadge(); return; }
    const size = Math.min(a.width, a.height, 160);
    const ghost = document.createElement("img");
    ghost.className = "fly-ghost";
    ghost.src = fromImg.currentSrc || fromImg.src;
    ghost.alt = "";
    const left = a.left + (a.width - size) / 2;
    const top = a.top + (a.height - size) / 2;
    Object.assign(ghost.style, { left: left + "px", top: top + "px", width: size + "px", height: size + "px" });
    document.body.appendChild(ghost);
    const dx = b.left + b.width / 2 - (left + size / 2);
    const dy = b.top + b.height / 2 - (top + size / 2);
    const end = Math.max(0.12, 24 / size);
    const anim = ghost.animate([
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70}px) scale(${(1 + end) / 2})`, opacity: 0.95, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(${end})`, opacity: 0.3 }
    ], { duration: 780, easing: "cubic-bezier(.45,0,.25,1)" });
    const done = () => { ghost.remove(); bumpBadge(); };
    anim.onfinish = done;
    anim.oncancel = done;
  }

  function addToCart(p, o, qty, button, fromImg) {
    cart.add(p.id, o.id, qty);
    const label = optionLabel(p, o);
    toast(`<span>${esc(t("toast.added"))} <strong>${esc(p.name)}</strong>${label ? " · " + esc(label) : ""}${qty > 1 ? " × " + digits(qty) : ""}</span><a href="cart.html">${esc(t("toast.view"))}</a>`);
    flyToCart(fromImg);
    if (button) {
      const original = button.dataset.label || button.textContent;
      button.dataset.label = original;
      button.textContent = t("card.added");
      button.classList.add("is-added");
      clearTimeout(button._t);
      button._t = setTimeout(() => { button.textContent = original; button.classList.remove("is-added"); }, 1600);
    }
  }

  /* ---------- Product card ---------- */

  function cardHTML(p, extra) {
    const d = defaultOption(p);
    let sub;
    if (p.type === "set") {
      sub = `<p class="card-sub">${esc(t("card.sub.set"))}</p>`;
    } else if (p.type === "shade") {
      sub = `<div class="swatches" role="radiogroup" aria-label="${esc(t("card.shade", { name: p.name }))}">${p.options.map((o) =>
        `<button type="button" class="swatch" role="radio" data-swatch="${esc(o.id)}" aria-checked="${o.id === d.id}" aria-label="${esc(o.name)}" title="${esc(o.name)}" style="--sw:${esc(o.swatch)}"></button>`).join("")}</div>
        <p class="card-sub" data-opt-name>${esc(d.name)}</p>`;
    } else if (p.type === "choice") {
      sub = `<label class="sr-only" for="sel-${esc(p.id)}">${esc(groupLabel(p))}: ${esc(p.name)}</label>
        <select class="card-select" id="sel-${esc(p.id)}" data-opt-select>${p.options.map((o) =>
          `<option value="${esc(o.id)}"${o.id === d.id ? " selected" : ""}>${esc([optName(o), optDetail(o)].filter(Boolean).join(" · "))}</option>`).join("")}</select>`;
    } else {
      sub = `<p class="card-sub">${esc(optDetail(d))}</p>`;
    }
    return `<article class="card" data-product="${esc(p.id)}" data-opt="${esc(d.id)}">
      <a class="card-media" href="${productUrl(p)}" tabindex="-1" aria-hidden="true">
        <img src="${img(p, true)}" srcset="${img(p, true)} 400w, ${img(p)} 800w" sizes="(min-width: 1080px) 280px, (min-width: 760px) 31vw, 46vw" width="400" height="400" loading="lazy" decoding="async" alt="">
      </a>
      <div class="card-body">
        <h3 class="card-title"><a href="${productUrl(p)}">${esc(p.name)}</a></h3>
        ${sub}
        ${extra || ""}
        <div class="card-foot">
          <span class="price" data-price>${priceHTML(p, d, true)}</span>
          ${cardButtonHTML(p, d)}
        </div>
      </div>
    </article>`;
  }

  function cardButtonHTML(p, o) {
    return hasPrice(o)
      ? `<button type="button" class="btn btn-sm" data-add aria-label="${esc(t("card.addLabel", { name: p.name }))}">${esc(t("card.add"))}</button>`
      : `<a class="btn btn-sm" data-ask href="${esc(askLink(p, o))}" target="_blank" rel="noopener" aria-label="${esc(t("card.askLabel", { name: p.name }))}">${esc(t("card.ask"))}</a>`;
  }

  function cardSetOption(card, optId) {
    const p = byId[card.dataset.product];
    const o = optionOf(p, optId);
    if (!o) return;
    card.dataset.opt = o.id;
    const price = $("[data-price]", card);
    if (price) price.innerHTML = priceHTML(p, o, true);
    const btn = $("[data-add], [data-ask]", card);
    if (btn) btn.outerHTML = cardButtonHTML(p, o);
    const name = $("[data-opt-name]", card);
    if (name) name.textContent = o.name;
    $$("[data-swatch]", card).forEach((s) => s.setAttribute("aria-checked", String(s.dataset.swatch === o.id)));
  }

  // One listener handles every card on every page.
  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add]");
    if (addBtn) {
      const card = addBtn.closest("[data-product]");
      const p = byId[card.dataset.product];
      addToCart(p, optionOf(p, card.dataset.opt), 1, addBtn, $("img", card));
      return;
    }
    const sw = e.target.closest("[data-swatch]");
    if (sw && sw.closest(".card")) cardSetOption(sw.closest(".card"), sw.dataset.swatch);
  });
  document.addEventListener("change", (e) => {
    if (e.target.matches("[data-opt-select]")) cardSetOption(e.target.closest(".card"), e.target.value);
  });
  // Arrow keys move between swatches (radio group behaviour).
  document.addEventListener("keydown", (e) => {
    const sw = e.target.closest && e.target.closest(".card [data-swatch]");
    if (!sw || !["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const all = $$("[data-swatch]", sw.parentElement);
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const next = all[(all.indexOf(sw) + step + all.length) % all.length];
    next.focus();
    cardSetOption(sw.closest(".card"), next.dataset.swatch);
  });

  /* ---------- Animations: scroll reveal and button ripple ---------- */

  let revealObserver = null;
  function observeReveal(el) {
    if (!el) return;
    if (revealObserver) revealObserver.observe(el);
    else el.classList.add("is-in");
  }
  function initReveal() {
    document.documentElement.classList.add("app-ready");
    ["#best-grid", "#category-grid", "#shop-grid", "[data-empty-grid]", "#cert-grid", "#tiktok-grid"].forEach((sel) => {
      const el = $(sel);
      if (el) el.setAttribute("data-reveal-stagger", "");
    });
    const els = $$("[data-reveal], [data-reveal-stagger]");
    if (!("IntersectionObserver" in window) || reduceMotion()) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        revealObserver.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    els.forEach((el) => revealObserver.observe(el));
  }

  function initButtons() {
    document.addEventListener("pointerdown", (e) => {
      const b = e.target.closest(".btn");
      if (!b || b.disabled || reduceMotion()) return;
      const r = b.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const dot = document.createElement("span");
      dot.className = "ripple";
      dot.setAttribute("aria-hidden", "true");
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      b.appendChild(dot);
      setTimeout(() => dot.remove(), 700);
    });
  }

  /* ---------- Header: shop menu, phone menu, language, call ---------- */

  function initHeader() {
    const drop = $(".nav-drop");
    if (drop) {
      const btn = $(".nav-drop-btn", drop);
      const panel = $(".nav-drop-panel", drop);
      let byHover = false;
      const set = (open) => { btn.setAttribute("aria-expanded", String(open)); panel.hidden = !open; drop.classList.toggle("is-open", open); };
      btn.addEventListener("click", () => {
        if (byHover) { byHover = false; set(true); return; }
        set(panel.hidden);
      });
      if (window.matchMedia && window.matchMedia("(hover: hover)").matches) {
        drop.addEventListener("mouseenter", () => { if (panel.hidden) { byHover = true; set(true); } });
        drop.addEventListener("mouseleave", () => { byHover = false; set(false); });
      }
      document.addEventListener("click", (e) => { if (!drop.contains(e.target)) set(false); });
      drop.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !panel.hidden) { set(false); btn.focus(); }
      });
      drop.addEventListener("focusout", (e) => { if (e.relatedTarget && !drop.contains(e.relatedTarget)) set(false); });
    }

    const menuBtn = $(".menu-btn");
    const menu = $("#mobile-menu");
    if (menuBtn && menu) {
      const set = (open) => {
        menuBtn.setAttribute("aria-expanded", String(open));
        menu.hidden = !open;
        document.body.classList.toggle("menu-open", open);
      };
      menuBtn.addEventListener("click", () => set(menu.hidden));
      menu.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !menu.hidden) { set(false); menuBtn.focus(); }
      });
      if (window.matchMedia) {
        const wide = window.matchMedia("(min-width: 960px)");
        const onWide = () => { if (wide.matches) set(false); };
        if (wide.addEventListener) wide.addEventListener("change", onWide);
      }
    }

    $$("[data-lang]").forEach((b) => b.addEventListener("click", () => I.setLang(b.dataset.lang)));

    const phone = onlyDigits(STORE.phone);
    if (phone) {
      $$("[data-call]").forEach((a) => { a.href = "tel:+" + phone; a.hidden = false; });
      $$("[data-call-number]").forEach((s) => { s.textContent = prettyPhone(phone); });
    }

    // Membership: talk to the owner on WhatsApp.
    $$("[data-member-wa]").forEach((a) => {
      const n = ownerNumber();
      if (n) a.href = waLink(t("member.msg"), n);
      else a.hidden = true;
    });
  }

  /* ---------- Shared chrome: toast, footer, WhatsApp button ---------- */

  function initChrome() {
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    document.body.appendChild(toastEl);

    const header = $(".site-header");
    const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 4);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const contact = $("[data-contact]");
    if (contact) {
      const items = [`<li>${esc(STORE.city || "Kathmandu, Nepal")}</li>`];
      const phone = onlyDigits(STORE.phone);
      if (phone) items.push(`<li><a href="tel:+${phone}">${esc(t("contact.call", { number: prettyPhone(phone) }))}</a></li>`);
      if (waNumber()) items.push(`<li><a href="${waLink(`Hello ${STORE.name}!`)}" target="_blank" rel="noopener">${esc(t("contact.whatsapp"))}</a></li>`);
      if (STORE.email) items.push(`<li><a href="mailto:${esc(STORE.email)}">${esc(STORE.email)}</a></li>`);
      [["instagram", "Instagram"], ["facebook", "Facebook"], ["tiktokPage", "TikTok"]].forEach(([key, label]) => {
        if (isHttps(STORE[key])) items.push(`<li><a href="${esc(STORE[key])}" target="_blank" rel="noopener">${label}</a></li>`);
      });
      if (isHttps(STORE.mapLink)) items.push(`<li><a href="${esc(STORE.mapLink)}" target="_blank" rel="noopener">${esc(t("contact.map"))}</a></li>`);
      contact.innerHTML = items.join("");
    }

    // Google Map in the footer.
    const map = $("[data-map]");
    if (map) {
      const embed = String(STORE.mapEmbed || "");
      if (/^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed\?/i.test(embed)) {
        $("[data-map-frame]", map).innerHTML = `<iframe src="${esc(embed)}" title="${esc(t("map.title"))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
        map.hidden = false;
      }
      const link = $("[data-map-link]", map);
      if (link && isHttps(STORE.mapLink)) { link.href = STORE.mapLink; link.hidden = false; map.hidden = false; }
    }

    // Floating "Chat with us" WhatsApp button (not on the cart page, which has its own order button).
    if (waNumber() && document.body.dataset.page !== "cart") {
      const fab = document.createElement("a");
      fab.className = "wa-fab";
      fab.href = waLink(`Hello ${STORE.name}! I have a question.`);
      fab.target = "_blank";
      fab.rel = "noopener";
      fab.setAttribute("aria-label", t("wa.chatLabel"));
      fab.innerHTML = ICON_WA + `<span class="wa-fab-text">${esc(t("wa.chat"))}</span>`;
      document.body.appendChild(fab);
    }
    cartChanged();
  }

  /* ---------- Certificates from the store settings (About page) ---------- */

  function initCerts() {
    const grid = $("#cert-grid");
    if (!grid || !Array.isArray(STORE.certificates)) return;
    STORE.certificates.forEach((c) => {
      if (!c || !c.title) return;
      const li = document.createElement("li");
      li.className = "cert";
      li.setAttribute("data-reveal", "");
      const logo = c.logo && !/^\s*javascript:/i.test(c.logo)
        ? `<img class="cert-logo" src="${esc(c.logo)}" alt="" loading="lazy" decoding="async">`
        : `<span class="cert-icon">${ICON_SHIELD}</span>`;
      li.innerHTML = `${logo}<h3>${esc(c.title)}</h3>${c.text ? `<p>${esc(c.text)}</p>` : ""}`;
      grid.appendChild(li);
    });
  }

  /* ---------- Home ---------- */

  function initHome() {
    const best = PRODUCTS.filter((p) => p.bestSeller).slice(0, 4);
    $("#best-grid").innerHTML = best.map((p) => cardHTML(p)).join("");

    $("#category-grid").innerHTML = CATEGORIES.map((c) => {
      const cover = byId[c.image] || PRODUCTS.find((p) => p.category === c.id);
      return `<a class="cat" href="shop.html?category=${esc(c.id)}">
        <span class="cat-media"><img src="${cover ? img(cover) : ""}" width="800" height="800" loading="lazy" decoding="async" alt=""></span>
        <span class="cat-name">${esc(catName(c))} ${ICON_ARROW}</span>
        <span class="cat-line">${esc(catLine(c))}</span>
      </a>`;
    }).join("");

    initNewsletter();
    initFacial();
    initSkinAi();
    initTikTok();
  }

  function initNewsletter() {
    const form = $("#newsletter-form");
    if (!form) return;
    const note = $("#newsletter-note");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const email = form.elements.email.value.trim();
      const cfg = STORE.newsletter || {};
      const button = $("button", form);
      button.disabled = true;
      if (isHttps(STORE.newsletterSubmit)) {
        // saved in the n8n data table "Atomy Newsletter"
        try {
          await postJSON(STORE.newsletterSubmit, { email, lang: I.lang, page: document.body.dataset.page || "", website: form.elements.website ? form.elements.website.value : "" }, 20000);
          form.reset();
          note.textContent = t("news.thanks");
        } catch (err) {
          note.textContent = (err && err.fromServer && err.message) || t("news.error");
        }
      } else if (cfg.formAction && cfg.emailField) {
        try {
          // Google Forms accepts a plain form post; "no-cors" means we can't read the reply, which is fine.
          await fetch(cfg.formAction, { method: "POST", mode: "no-cors", body: new URLSearchParams({ [cfg.emailField]: email }) });
          form.reset();
          note.textContent = t("news.thanks");
        } catch (err) {
          note.textContent = t("news.error");
        }
      } else {
        // Newsletter not connected yet: send the sign-up on WhatsApp so it isn't lost.
        window.open(waLink(`Hello ${STORE.name}! Please add me to your newsletter: ${email}`), "_blank", "noopener");
        form.reset();
        note.textContent = t("news.wa");
      }
      button.disabled = false;
    });
  }

  /* ---------- Free facial: video and booking on WhatsApp ---------- */

  function youTubeId(url) {
    const m = String(url || "").match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
  }

  function initFacial() {
    const media = $("[data-facial-media]");
    const video = String(STORE.facialVideo || "").trim();
    if (media && video) {
      const yt = youTubeId(video);
      const poster = $("img", media);
      if (yt) {
        // Load YouTube only when the visitor presses play (keeps the page fast).
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "video-play";
        btn.setAttribute("aria-label", t("facial.play"));
        btn.innerHTML = `<span class="video-play-icon">${ICON_PLAY}</span>`;
        media.classList.add("has-video");
        media.appendChild(btn);
        btn.addEventListener("click", () => {
          media.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1" title="${esc(t("facial.play"))}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
        });
      } else if (/\.(mp4|webm)(\?.*)?$/i.test(video) && !/^\s*javascript:/i.test(video)) {
        media.classList.add("has-video");
        media.innerHTML = `<video controls playsinline preload="none"${poster ? ` poster="${esc(poster.getAttribute("src"))}"` : ""} src="${esc(video)}"></video>`;
      }
    }

    const form = $("#facial-form");
    if (!form) return;
    const note = $("#facial-note");
    const date = form.elements.date;
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    date.min = today;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const phone = form.elements.phone.value.trim();
      const when = date.value;
      if (!name || onlyDigits(phone).length < 7 || !when) {
        note.textContent = t("facial.need");
        (!name ? form.elements.name : onlyDigits(phone).length < 7 ? form.elements.phone : date).focus();
        return;
      }
      const lines = [
        `Hello ${STORE.name}! I'd like to book a free facial demo.`,
        "",
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Preferred date: ${when} (${form.elements.time.value})`
      ];
      const extra = form.elements.note.value.trim();
      if (extra) lines.push(`Note: ${extra}`);
      window.open(waLink(lines.join("\n"), ownerNumber()), "_blank", "noopener");
      note.textContent = t("facial.sent");
    });
  }

  /* ---------- Photo helpers (resize in the browser before upload) ---------- */

  function resizeImage(file, max, quality) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//.test(file.type || "image/")) { reject(new Error("not an image")); return; }
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        const scale = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
        const w = Math.max(1, Math.round(im.naturalWidth * scale));
        const h = Math.max(1, Math.round(im.naturalHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(im, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error("could not decode")); };
      im.src = url;
    });
  }

  // POST as text/plain so the browser sends it straight away (no CORS preflight).
  async function postJSON(url, data, ms) {
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : 0;
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(data), signal: ctrl ? ctrl.signal : undefined });
      let body = null;
      try { body = await res.json(); } catch (e) { body = null; }
      if (res.ok && body && body.ok !== false) return { ok: true, body };
      throw Object.assign(new Error((body && body.error) || ""), { fromServer: true });
    } finally {
      clearTimeout(timer);
    }
  }

  /* ---------- AI skin suggestions ---------- */

  function initSkinAi() {
    const section = $("#ai-skin");
    if (!section || !isHttps(STORE.skinAi)) return;
    section.hidden = false;
    const form = $("#ai-form");
    const file = $("#ai-file");
    const preview = $("[data-ai-preview]");
    const dropText = $(".ai-drop-text", form);
    const note = $("#ai-note");
    const result = $("#ai-result");
    const button = $('button[type="submit"]', form);
    let photo = "";

    file.addEventListener("change", async () => {
      const f = file.files && file.files[0];
      if (!f) return;
      note.textContent = "";
      try {
        photo = await resizeImage(f, 768, 0.82);
        preview.innerHTML = `<img src="${photo}" alt="">`;
        preview.classList.add("has-photo");
        dropText.textContent = t("ai.change");
      } catch (e) {
        photo = "";
        note.textContent = t("ai.badPhoto");
      }
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!photo) { note.textContent = t("ai.needPhoto"); file.focus(); return; }
      if (!$("#ai-consent").checked) { note.textContent = t("ai.needConsent"); $("#ai-consent").focus(); return; }
      button.disabled = true;
      form.classList.add("is-busy");
      note.textContent = t("ai.working");
      result.hidden = true;
      try {
        const res = await postJSON(STORE.skinAi, { consent: true, lang: I.lang, image: photo }, 60000);
        renderSkinResult(result, res.body);
        note.textContent = "";
        result.hidden = false;
        observeReveal(result);
        result.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "nearest" });
      } catch (err) {
        note.textContent = (err && err.fromServer && err.message) || t("ai.error");
      } finally {
        button.disabled = false;
        form.classList.remove("is-busy");
      }
    });
  }

  function renderSkinResult(box, data) {
    const picks = (Array.isArray(data.suggestions) ? data.suggestions : []).filter((s) => s && byId[s.id]);
    const obs = Array.isArray(data.observations) ? data.observations.filter(Boolean) : [];
    box.innerHTML = `<h3>${esc(t("ai.resultTitle"))}</h3>
      ${data.summary ? `<p class="ai-summary">${esc(data.summary)}</p>` : ""}
      ${obs.length ? `<ul class="ai-obs">${obs.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>` : ""}
      <div class="ai-picks">${picks.map((s) => cardHTML(byId[s.id], s.why ? `<p class="ai-why">${esc(s.why)}</p>` : "")).join("")}</div>`;
  }

  /* ---------- TikTok videos: each thumbnail opens that exact video ---------- */

  function initTikTok() {
    const section = $("#tiktok");
    const grid = $("#tiktok-grid");
    const videos = (Array.isArray(STORE.tiktokVideos) ? STORE.tiktokVideos : [])
      .filter((v) => v && /^https:\/\/(www\.|vm\.|vt\.|m\.)?tiktok\.com\//i.test(v.url || ""));
    if (!section || !grid || !videos.length) return;
    grid.innerHTML = videos.map((v) => {
      const thumb = v.thumb && !/^\s*javascript:/i.test(v.thumb)
        ? `<img src="${esc(v.thumb)}" alt="" loading="lazy" decoding="async">` : "";
      const title = v.title || "TikTok";
      return `<a class="tt-card${thumb ? "" : " tt-card--blank"}" href="${esc(v.url)}" target="_blank" rel="noopener">
        <span class="tt-media">${thumb}<span class="tt-play">${ICON_PLAY}</span></span>
        <span class="tt-title">${esc(title)}</span>
        <span class="tt-cta">${esc(t("tiktok.watch"))} ${ICON_ARROW}</span>
      </a>`;
    }).join("");
    const all = $("[data-tiktok-page]");
    if (all && isHttps(STORE.tiktokPage)) { all.href = STORE.tiktokPage; all.hidden = false; }
    section.hidden = false;
  }

  /* ---------- Shop ---------- */

  const PRICE_BANDS = {
    any: () => true,
    "under-3000": (n) => n < 3000,
    "3000-10000": (n) => n >= 3000 && n <= 10000,
    "over-10000": (n) => n > 10000
  };

  function initShop() {
    const params = new URLSearchParams(location.search);
    const validCats = ["all", "best"].concat(CATEGORIES.map((c) => c.id));
    const state = {
      cat: validCats.includes(params.get("category")) ? params.get("category") : "all",
      price: PRICE_BANDS[params.get("price")] ? params.get("price") : "any",
      sort: ["featured", "price-asc", "price-desc"].includes(params.get("sort")) ? params.get("sort") : "featured"
    };

    const chips = $("#chips");
    const grid = $("#shop-grid");
    const count = $("#result-count");
    const priceSel = $("#price-filter");
    const sortSel = $("#sort");

    chips.innerHTML = [["all", t("chip.all")], ["best", t("chip.best")]].concat(CATEGORIES.map((c) => [c.id, catName(c)]))
      .map(([id, label]) => `<button type="button" class="chip" data-cat="${esc(id)}" aria-pressed="false">${esc(label)}</button>`).join("");
    priceSel.value = state.price;
    sortSel.value = state.sort;

    function render() {
      // Products without an MRP yet only show under "Any price" and sort to the end.
      let list = PRODUCTS.map((p, i) => { const d = defaultOption(p); return { p, i, price: hasPrice(d) ? d.price : null }; });
      if (state.cat === "best") list = list.filter((x) => x.p.bestSeller);
      else if (state.cat !== "all") list = list.filter((x) => x.p.category === state.cat);
      list = list.filter((x) => state.price === "any" || (x.price !== null && PRICE_BANDS[state.price](x.price)));
      const last = (x) => (x.price === null ? 1 : 0);
      if (state.sort === "price-asc") list.sort((a, b) => last(a) - last(b) || a.price - b.price || a.i - b.i);
      else if (state.sort === "price-desc") list.sort((a, b) => last(a) - last(b) || b.price - a.price || a.i - b.i);
      else list.sort((a, b) => (b.p.bestSeller ? 1 : 0) - (a.p.bestSeller ? 1 : 0) || a.i - b.i);

      grid.innerHTML = list.length
        ? list.map((x) => cardHTML(x.p)).join("")
        : `<div class="empty-state"><p>${esc(t("shop.none"))}</p><button type="button" class="btn btn-ghost" data-reset>${esc(t("shop.reset"))}</button></div>`;
      count.textContent = counted(list.length, "shop.count1", "shop.count");
      $$(".chip", chips).forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.cat === state.cat)));

      const q = new URLSearchParams();
      if (state.cat !== "all") q.set("category", state.cat);
      if (state.price !== "any") q.set("price", state.price);
      if (state.sort !== "featured") q.set("sort", state.sort);
      history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : ""));
    }

    chips.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      state.cat = chip.dataset.cat;
      render();
    });
    priceSel.addEventListener("change", () => { state.price = priceSel.value; render(); });
    sortSel.addEventListener("change", () => { state.sort = sortSel.value; render(); });
    grid.addEventListener("click", (e) => {
      if (!e.target.closest("[data-reset]")) return;
      state.cat = "all"; state.price = "any"; priceSel.value = "any";
      render();
    });
    const bestBtn = $("[data-show-best]");
    if (bestBtn) bestBtn.addEventListener("click", () => {
      state.cat = "best";
      render();
      $("#products").scrollIntoView();
    });

    render();
    priceRefreshers.push(render);
  }

  /* ---------- Product page ---------- */

  function optionPriceHTML(p, o) {
    if (!hasPrice(o)) return esc(t("price.ask"));
    const s = savingFor(p, o);
    return money(o.price) + (s ? `<s class="price-was"><span class="sr-only">${esc(t("price.sep"))}: </span>${money(s.separate)}</s>` : "");
  }

  function optionsHTML(p, sel) {
    if (p.type === "single") return "";
    if (p.type === "shade") {
      return `<fieldset class="options"><legend>${esc(t("opt.shade"))}: <span data-shade-name>${esc(sel.name)}</span></legend>
        <div class="swatch-list">${p.options.map((o) => `<label class="swatch-option" title="${esc(o.name)}">
          <input type="radio" name="opt" value="${esc(o.id)}"${o.id === sel.id ? " checked" : ""}>
          <span class="swatch" style="--sw:${esc(o.swatch)}"></span><span class="sr-only">${esc(o.name)}</span>
        </label>`).join("")}</div></fieldset>`;
    }
    const legend = p.type === "set" ? t("opt.setLegend") : groupLabel(p);
    return `<fieldset class="options"><legend>${esc(legend)}</legend><div class="option-list">${p.options.map((o) => {
      const s = savingFor(p, o);
      return `<label class="option-row${o.id === sel.id ? " is-selected" : ""}">
        <input type="radio" name="opt" value="${esc(o.id)}"${o.id === sel.id ? " checked" : ""}>
        <span class="option-name">${esc(optName(o))}${o.detail ? `<small>${esc(optDetail(o))}</small>` : ""}</span>
        <span class="option-price">${optionPriceHTML(p, o)}</span>
      </label>`;
    }).join("")}</div></fieldset>`;
  }

  function detailsHTML(p) {
    let extra = "";
    if (p.type === "set") {
      const s = setInfo(p);
      const items = s ? s.items : [];
      extra = `<ul class="contents">${items.map((o) => `<li><span>${esc(o.name)}${o.detail ? ` · <span class="nowrap">${esc(o.detail)}</span>` : ""}</span><span>${esc(priceText(o))}</span></li>`).join("")}</ul>
        ${s && s.saving > 0 ? `<p class="save-line">${esc(t("product.saving", { amount: money(s.saving) }))}</p>` : ""}`;
    } else if (p.type === "shade") {
      extra = `<ul class="contents">${p.options.map((o) => `<li><span><span class="swatch" style="--sw:${esc(o.swatch)}" aria-hidden="true"></span>${esc(o.name)}</span><span>${esc(priceText(o))}</span></li>`).join("")}</ul>`;
    } else if (p.type === "choice") {
      extra = `<ul class="contents">${p.options.map((o) => `<li><span>${esc([optName(o), optDetail(o)].filter(Boolean).join(" · "))}</span><span>${esc(priceText(o))}</span></li>`).join("")}</ul>`;
    }
    const title = p.type === "set" ? t("product.inSet") : p.type === "shade" ? t("product.shades") : p.type === "choice" ? t("product.options") : t("product.about");
    return `<section class="container details" aria-label="${esc(title)}">
      <div class="detail-card" data-reveal><h2>${esc(title)}</h2><p>${esc(I.productText(p, "about"))}</p>${extra}</div>
      <div class="detail-card" data-reveal><h2>${esc(t("product.howTitle"))}</h2>
        <ol class="steps">
          <li><span><strong>${esc(t("product.how1t"))}</strong>${esc(t("product.how1d"))}</span></li>
          <li><span><strong>${esc(t("product.how2t"))}</strong>${esc(t("product.how2d"))}</span></li>
          <li><span><strong>${esc(t("product.how3t"))}</strong>${esc(t("product.how3d"))}</span></li>
        </ol>
      </div>
    </section>`;
  }

  function initProduct() {
    const root = $("#product-root");
    const p = byId[new URLSearchParams(location.search).get("id")];
    if (!p) {
      root.innerHTML = `<section class="container not-found"><h1>${esc(t("product.notFound.title"))}</h1><p>${esc(t("product.notFound.line"))}</p><a class="btn btn-lg" href="shop.html">${esc(t("product.notFound.cta"))}</a></section>`;
      document.title = `Product not found · ${STORE.name}`;
      return;
    }

    document.title = `${p.name} · ${STORE.name}`;
    try {
      const prices = p.options.filter(hasPrice).map((o) => o.price);
      const ld = document.createElement("script");
      ld.type = "application/ld+json";
      const data = {
        "@context": "https://schema.org", "@type": "Product", name: p.name,
        image: [new URL(img(p), location.href).href], description: `${p.line} ${p.about}`,
        brand: { "@type": "Brand", name: "Atomy" }, category: p.category
      };
      if (prices.length) {
        data.offers = prices.length > 1
          ? { "@type": "AggregateOffer", priceCurrency: "NPR", lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length }
          : { "@type": "Offer", priceCurrency: "NPR", price: prices[0], url: location.href };
      }
      ld.textContent = JSON.stringify(data);
      document.head.appendChild(ld);
    } catch (e) { /* structured data is optional */ }
    if (/^https?:$/.test(location.protocol)) {
      const canon = document.createElement("link");
      canon.rel = "canonical";
      canon.href = `${location.origin}${location.pathname}?id=${encodeURIComponent(p.id)}`;
      document.head.appendChild(canon);
    }
    const metaDesc = $('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", `${p.name}: ${p.line} MRP in NPR. Order on WhatsApp from ${STORE.name}.`);

    let sel = defaultOption(p);
    let qty = 1;
    const fab = $(".wa-fab");
    if (fab) fab.href = waLink(`Hello ${STORE.name}! I have a question about ${p.name}.`);

    root.innerHTML = `<section class="container product">
        <div class="product-media"><img src="${img(p)}" width="800" height="800" alt="${esc(p.name)}" fetchpriority="high"></div>
        <div class="product-info">
          <h1>${esc(p.name)}</h1>
          <p class="lede">${esc(I.productText(p, "line"))}</p>
          <p class="product-price" data-price aria-live="polite"></p>
          <p class="save-note save-note--lg" data-save hidden></p>
          ${optionsHTML(p, sel)}
          <div class="buy-row">
            <div class="qty">
              <button type="button" data-step="-1" aria-label="${esc(t("product.qtyDec"))}">−</button>
              <input type="number" inputmode="numeric" min="1" max="${MAX_QTY}" value="1" aria-label="${esc(t("product.qty"))}" data-qty>
              <button type="button" data-step="1" aria-label="${esc(t("product.qtyInc"))}">+</button>
            </div>
            <button type="button" class="btn btn-lg" data-add-main>${esc(t("card.add"))}</button>
            <a class="btn btn-lg" data-ask-main href="${esc(askLink(p, sel))}" target="_blank" rel="noopener" hidden>${ICON_WA}<span>${esc(t("product.ask"))}</span></a>
          </div>
          <p class="assure">${ICON_CHAT}<span>${esc(t("product.assure"))}</span></p>
        </div>
      </section>
      ${detailsHTML(p)}
      ${reviewsHTML()}
      <section class="section" aria-labelledby="related-title">
        <div class="container">
          <div class="section-head" data-reveal><h2 id="related-title">${esc(t("product.related"))}</h2><a class="text-link" href="shop.html">${esc(t("common.shopAll"))}</a></div>
          <div class="grid grid--4" id="related-grid" data-reveal-stagger></div>
        </div>
      </section>`;

    const priceEl = $("[data-price]", root);
    const saveEl = $("[data-save]", root);
    const qtyInput = $("[data-qty]", root);
    const minus = $('[data-step="-1"]', root);
    const photo = $(".product-media img", root);
    const bar = $("#buy-bar");

    function update() {
      const extra = p.type === "single" && sel.detail ? ` <small>· ${esc(optDetail(sel))}</small>` : "";
      priceEl.innerHTML = priceHTML(p, sel) + extra;
      const s = savingFor(p, sel);
      saveEl.hidden = !s;
      saveEl.textContent = s ? t("card.save", { amount: money(s.saving) }) : "";
      const shadeName = $("[data-shade-name]", root);
      if (shadeName) shadeName.textContent = sel.name;
      $$(".option-row", root).forEach((row) => row.classList.toggle("is-selected", $("input", row).checked));
      qtyInput.value = qty;
      minus.disabled = qty <= 1;
      // No MRP yet: swap quantity + "Add to cart" for an "Ask the price on WhatsApp" link.
      const priced = hasPrice(sel);
      $(".qty", root).hidden = !priced;
      $("[data-add-main]", root).hidden = !priced;
      const ask = $("[data-ask-main]", root);
      ask.hidden = priced;
      ask.href = askLink(p, sel);
      if (bar) {
        $("[data-bar-name]", bar).textContent = [p.name, p.type === "single" ? "" : (p.type === "shade" ? sel.name : optName(sel))].filter(Boolean).join(" · ");
        $("[data-bar-price]", bar).textContent = priced ? money(sel.price * qty) : t("price.ask");
        $("[data-bar-add]", bar).textContent = t(priced ? "card.add" : "card.ask");
      }
    }

    root.addEventListener("change", (e) => {
      if (e.target.name === "opt") { sel = optionOf(p, e.target.value) || sel; update(); }
    });
    root.addEventListener("click", (e) => {
      const step = e.target.closest("[data-step]");
      if (step) { qty = clampQty(qty + Number(step.dataset.step)); update(); }
      const add = e.target.closest("[data-add-main]");
      if (add) addToCart(p, sel, qty, add, photo);
    });
    qtyInput.addEventListener("change", () => { qty = clampQty(qtyInput.value); update(); });

    // Sticky add-to-cart bar on phones once the main button scrolls away.
    if (bar && "IntersectionObserver" in window) {
      const buyRow = $(".buy-row", root);
      $("[data-bar-add]", bar).addEventListener("click", (e) => {
        if (hasPrice(sel)) addToCart(p, sel, qty, e.currentTarget, null);
        else window.open(askLink(p, sel), "_blank", "noopener");
      });
      new IntersectionObserver(([entry]) => {
        const show = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        bar.classList.toggle("is-visible", show);
        bar.toggleAttribute("inert", !show);
        document.body.classList.toggle("has-buy-bar", show);
      }).observe(buyRow);
    }

    priceRefreshers.push(() => {
      $$(".option-row", root).forEach((row) => {
        const o = optionOf(p, $("input", row).value);
        if (o) $(".option-price", row).innerHTML = optionPriceHTML(p, o);
      });
      const det = $(".details", root);
      if (det) {
        det.outerHTML = detailsHTML(p);
        $$(".details [data-reveal]", root).forEach((el) => el.classList.add("is-in"));
      }
      update();
    });

    const related = PRODUCTS.filter((x) => x.id !== p.id && x.category === p.category);
    PRODUCTS.forEach((x) => { if (x.id !== p.id && x.bestSeller && !related.includes(x)) related.push(x); });
    $("#related-grid").innerHTML = related.slice(0, 4).map((x) => cardHTML(x)).join("");

    $$("[data-reveal], [data-reveal-stagger]", root).forEach(observeReveal);
    update();
    initReviews(p);
  }

  /* ---------- Reviews (product page) ---------- */

  function starsHTML(r) {
    const n = Math.max(0, Math.min(5, Math.round(Number(r) || 0)));
    let out = "";
    for (let i = 1; i <= 5; i++) out += `<span class="${i <= n ? "on" : "off"}">${ICON_STAR}</span>`;
    return `<span class="stars" role="img" aria-label="${esc(t("rv.avg", { avg: digits(n) }))}">${out}</span>`;
  }

  function reviewsHTML() {
    if (!isHttps(STORE.reviewsFeed) && !isHttps(STORE.reviewSubmit)) return "";
    const stars = [1, 2, 3, 4, 5].map((n) => `<input type="radio" name="rating" value="${n}" id="rv-r${n}" class="sr-only"><label for="rv-r${n}" data-star="${n}">${ICON_STAR}<span class="sr-only">${esc(t("rv.stars", { n: digits(n) }))}</span></label>`).join("");
    return `<section class="section reviews" id="reviews" aria-labelledby="rv-title">
      <div class="container">
        <div class="reviews-head" data-reveal>
          <div>
            <h2 id="rv-title">${esc(t("rv.title"))}</h2>
            <p class="rv-summary" data-rv-summary>${isHttps(STORE.reviewsFeed) ? esc(t("rv.loading")) : esc(t("rv.none"))}</p>
          </div>
          ${isHttps(STORE.reviewSubmit) ? `<button type="button" class="btn btn-ghost" data-rv-open aria-expanded="false" aria-controls="rv-form">${esc(t("rv.write"))}</button>` : ""}
        </div>
        ${isHttps(STORE.reviewSubmit) ? `<form class="rv-form" id="rv-form" hidden novalidate>
          <fieldset class="rv-rate"><legend>${esc(t("rv.rating"))}</legend><div class="rv-stars-input" data-stars>${stars}</div></fieldset>
          <div class="field-row">
            <div class="field"><label for="rv-name">${esc(t("rv.name"))}</label><input id="rv-name" name="name" maxlength="60" autocomplete="name" required></div>
            <div class="field"><label for="rv-city">${esc(t("rv.city"))}</label><input id="rv-city" name="city" maxlength="60" autocomplete="address-level2"></div>
          </div>
          <div class="field"><label for="rv-text">${esc(t("rv.text"))}</label><textarea id="rv-text" name="text" rows="4" minlength="10" maxlength="1000" required></textarea></div>
          <div class="field">
            <label class="rv-photo-pick" for="rv-photos">${ICON_CAMERA}<span>${esc(t("rv.photos"))}</span></label>
            <input id="rv-photos" name="photos" type="file" accept="image/*" multiple class="sr-only">
            <div class="rv-thumbs" data-rv-thumbs></div>
          </div>
          <div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
          <label class="consent"><input type="checkbox" name="consent"> <span>${esc(t("rv.consent"))}</span></label>
          <button class="btn btn-lg" type="submit">${esc(t("rv.submit"))}</button>
          <p class="form-note" data-rv-note role="status" aria-live="polite"></p>
        </form>` : ""}
        <ul class="rv-list" data-rv-list></ul>
        <button type="button" class="btn btn-ghost rv-more" data-rv-more hidden>${esc(t("rv.more"))}</button>
      </div>
    </section>`;
  }

  async function getReviews(id) {
    const key = "aen-rv-" + id;
    try {
      const c = JSON.parse(sessionStorage.getItem(key) || "null");
      if (c && Date.now() - c.at < 30 * 60 * 1000) return c.data;
    } catch (e) { /* no cache */ }
    const url = STORE.reviewsFeed + (STORE.reviewsFeed.includes("?") ? "&" : "?") + "product=" + encodeURIComponent(id);
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("reviews HTTP " + res.status);
    const data = await res.json();
    try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch (e) { /* too big for cache: fine */ }
    return data;
  }

  const safePhoto = (src) => typeof src === "string" && (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src) || isHttps(src));

  function formatDate(s) {
    const d = new Date(s);
    if (!s || isNaN(d)) return "";
    try { return d.toLocaleDateString(NE ? "ne-NP" : "en-GB", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return d.toISOString().slice(0, 10); }
  }

  function reviewItemHTML(r) {
    const meta = [r.city, formatDate(r.date)].filter(Boolean).map(esc).join(" · ");
    const photos = (Array.isArray(r.photos) ? r.photos : []).filter(safePhoto).slice(0, 2);
    return `<li class="rv-item">
      <div class="rv-top">${starsHTML(r.rating)}<strong>${esc(r.name || "")}</strong>${meta ? `<span class="rv-meta">${meta}</span>` : ""}</div>
      <p>${esc(r.text || "")}</p>
      ${photos.length ? `<div class="rv-photos">${photos.map((src) => `<button type="button" class="rv-photo" data-full="${esc(src)}"><img src="${esc(src)}" alt="${esc(t("rv.photo"))}" loading="lazy" decoding="async"></button>`).join("")}</div>` : ""}
    </li>`;
  }

  function initReviews(p) {
    const section = $("#reviews");
    if (!section) return;
    const summary = $("[data-rv-summary]", section);
    const list = $("[data-rv-list]", section);
    const more = $("[data-rv-more]", section);
    const SHOW = 6;

    function render(data) {
      const reviews = (data && Array.isArray(data.reviews) ? data.reviews : []).filter((r) => r && r.text);
      if (!reviews.length) { summary.textContent = t("rv.none"); return; }
      const avg = Number(data.average) || reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length;
      const avgText = digits((Math.round(avg * 10) / 10).toFixed(1));
      summary.innerHTML = `${starsHTML(avg)} <strong>${esc(t("rv.avg", { avg: avgText }))}</strong> · ${esc(counted(Number(data.count) || reviews.length, "rv.count1", "rv.count"))}`;
      list.innerHTML = reviews.map(reviewItemHTML).join("");
      $$(".rv-item", list).forEach((li, i) => { li.hidden = i >= SHOW; });
      more.hidden = reviews.length <= SHOW;
    }
    more.addEventListener("click", () => {
      $$(".rv-item", list).forEach((li) => { li.hidden = false; });
      more.hidden = true;
    });

    // Load reviews only when the visitor scrolls near them (each load counts as an n8n run).
    if (isHttps(STORE.reviewsFeed)) {
      let started = false;
      const load = () => {
        if (started) return;
        started = true;
        getReviews(p.id).then(render).catch(() => { summary.textContent = t("rv.offline"); });
      };
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((entries) => { if (entries.some((en) => en.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: "600px 0px" });
        io.observe(section);
      } else load();
    }

    // Photo lightbox
    const box = $("#lightbox");
    list.addEventListener("click", (e) => {
      const b = e.target.closest("[data-full]");
      if (!b) return;
      if (box && typeof box.showModal === "function") {
        $("#lightbox-img", box).src = b.dataset.full;
        $("#lightbox-img", box).alt = t("rv.photo");
        box.showModal();
      }
    });
    if (box) {
      box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".lightbox-close")) box.close(); });
    }

    // Write a review
    const form = $("#rv-form");
    const open = $("[data-rv-open]", section);
    if (!form || !open) return;
    const note = $("[data-rv-note]", form);
    const thumbs = $("[data-rv-thumbs]", form);
    const starWrap = $("[data-stars]", form);
    const submit = $('button[type="submit"]', form);
    let photos = [];

    open.addEventListener("click", () => {
      form.hidden = !form.hidden;
      open.setAttribute("aria-expanded", String(!form.hidden));
      if (!form.hidden) $('input[name="rating"]', form).focus();
    });

    const paintStars = (v) => $$("[data-star]", starWrap).forEach((l) => l.classList.toggle("is-on", Number(l.dataset.star) <= v));
    starWrap.addEventListener("change", () => paintStars(Number(form.elements.rating.value)));
    starWrap.addEventListener("mouseover", (e) => { const l = e.target.closest("[data-star]"); if (l) paintStars(Number(l.dataset.star)); });
    starWrap.addEventListener("mouseleave", () => paintStars(Number(form.elements.rating.value) || 0));

    $("#rv-photos", form).addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      note.textContent = files.length > 2 ? t("rv.tooMany") : "";
      photos = [];
      for (const f of files.slice(0, 2)) {
        try {
          let data = await resizeImage(f, 800, 0.72);
          if (data.length > 390000) data = await resizeImage(f, 600, 0.6);
          photos.push(data);
        } catch (err) { note.textContent = t("rv.badPhoto"); }
      }
      thumbs.innerHTML = photos.map((src) => `<img src="${src}" alt="">`).join("");
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const rating = Number(form.elements.rating.value);
      const name = form.elements.name.value.trim();
      const text = form.elements.text.value.trim();
      if (!(rating >= 1 && rating <= 5)) { note.textContent = t("rv.needStars"); $('input[name="rating"]', form).focus(); return; }
      if (name.length < 2 || text.length < 10 || !form.elements.consent.checked) { note.textContent = t("rv.needAll"); return; }
      submit.disabled = true;
      note.textContent = t("rv.sending");
      try {
        const res = await postJSON(STORE.reviewSubmit, {
          product_id: p.id, product_name: p.name, name, city: form.elements.city.value.trim(),
          rating, text, photos, consent: true, website: form.elements.website.value
        }, 30000);
        form.reset();
        photos = [];
        thumbs.innerHTML = "";
        paintStars(0);
        note.textContent = t("rv.thanks");
      } catch (err) {
        note.textContent = (err && err.fromServer && err.message) || t("rv.error");
      } finally {
        submit.disabled = false;
      }
    });
  }

  /* ---------- Cart page ---------- */

  const DELIVERY_KEY = "aen-delivery-v1";

  function orderMessage() {
    const out = [`Hello ${STORE.name}! I'd like to order:`, ""];
    cart.lines().forEach((l, i) => {
      const label = optionLabelEn(l.product, l.option);
      const code = l.option.code ? ` [code ${l.option.code}]` : "";
      out.push(`${i + 1}. ${l.product.name}${label ? ` (${label})` : ""}${code} × ${l.qty} = ${moneyEn(l.total)}`);
    });
    out.push("", `Total: ${moneyEn(cart.total())}`);
    let d = {};
    try { d = JSON.parse(storage.get(DELIVERY_KEY) || "{}") || {}; } catch (e) { d = {}; }
    const place = (d.address || "").trim();
    if ((d.name || "").trim() || place || (d.note || "").trim()) out.push("");
    if ((d.name || "").trim()) out.push(`Name: ${d.name.trim()}`);
    if (place) out.push(`Deliver to: ${place}`);
    if ((d.note || "").trim()) out.push(`Note: ${d.note.trim()}`);
    return out.join("\n");
  }

  function initCart() {
    const list = $("[data-cart-list]");
    const layout = $("[data-cart-layout]");
    const empty = $("[data-cart-empty]");
    const lede = $("[data-cart-lede]");
    const cta = $("[data-cart-cta]");
    const form = $("#delivery-form");
    const sentNote = $("[data-sent-note]");
    const savingsRow = $("[data-savings-row]");

    // Restore delivery details typed earlier.
    let saved = {};
    try { saved = JSON.parse(storage.get(DELIVERY_KEY) || "{}") || {}; } catch (e) { saved = {}; }
    ["name", "address", "note"].forEach((k) => { if (saved[k] && form.elements[k]) form.elements[k].value = saved[k]; });
    form.addEventListener("input", () => {
      const data = {};
      ["name", "address", "note"].forEach((k) => { data[k] = form.elements[k].value; });
      storage.set(DELIVERY_KEY, JSON.stringify(data));
      refreshLinks();
    });
    form.addEventListener("submit", (e) => e.preventDefault());

    function refreshLinks() {
      const href = waLink(orderMessage());
      $$("[data-checkout]").forEach((a) => { a.href = href; });
      if (cart.items.length) cta.href = href;
    }

    function render() {
      const lines = cart.lines();
      // Remember which control had focus so re-rendering doesn't lose the keyboard position.
      const active = document.activeElement;
      const activeRow = active && active.closest && active.closest("[data-key]");
      const focusKey = activeRow ? activeRow.dataset.key : null;
      const focusRole = active && active.dataset ? (active.dataset.role || null) : null;

      if (!lines.length) {
        layout.hidden = true;
        empty.hidden = false;
        lede.textContent = t("cart.emptyLede");
        cta.textContent = t("cart.start");
        cta.href = "shop.html";
        cta.removeAttribute("target");
        cta.removeAttribute("rel");
        const grid = $("[data-empty-grid]");
        if (!grid.children.length) grid.innerHTML = PRODUCTS.filter((p) => p.bestSeller).slice(0, 4).map((p) => cardHTML(p)).join("");
        return;
      }

      layout.hidden = false;
      empty.hidden = true;
      const itemsText = counted(cart.count(), "cart.item1", "cart.count");
      lede.textContent = t("cart.lede", { count: itemsText, total: money(cart.total()) });
      cta.textContent = t("cart.order");
      cta.target = "_blank";
      cta.rel = "noopener";

      list.innerHTML = lines.map((l) => {
        const p = l.product, o = l.option, key = `${p.id}::${o.id}`;
        const label = optionLabel(p, o);
        return `<li class="cart-item" data-key="${esc(key)}">
          <a class="cart-thumb" href="${productUrl(p)}" tabindex="-1" aria-hidden="true"><img src="${img(p, true)}" width="400" height="400" alt="" loading="lazy" decoding="async"></a>
          <div class="cart-info">
            <h3 class="cart-name"><a href="${productUrl(p)}">${esc(p.name)}</a></h3>
            ${label ? `<p class="cart-opt">${esc(label)}</p>` : ""}
            <p class="cart-unit">${esc(t("cart.each", { price: money(o.price) }))}</p>
            ${l.saving ? `<p class="save-note">${esc(t("cart.setSave", { amount: money(l.saving) }))}</p>` : ""}
            <div class="cart-controls">
              <div class="qty qty--sm">
                <button type="button" data-role="dec" aria-label="${esc(t("cart.dec", { name: p.name }))}"${l.qty <= 1 ? " disabled" : ""}>−</button>
                <input type="number" inputmode="numeric" min="1" max="${MAX_QTY}" value="${l.qty}" data-role="qty" aria-label="${esc(t("cart.qtyOf", { name: p.name }))}">
                <button type="button" data-role="inc" aria-label="${esc(t("cart.inc", { name: p.name }))}"${l.qty >= MAX_QTY ? " disabled" : ""}>+</button>
              </div>
              <button type="button" class="link-btn" data-role="remove">${esc(t("cart.remove"))}<span class="sr-only"> ${esc(p.name)}</span></button>
            </div>
          </div>
          <p class="cart-line-total">${money(l.total)}</p>
        </li>`;
      }).join("");

      $("[data-subtotal]").textContent = money(cart.total());
      $("[data-total]").textContent = money(cart.total());
      $("[data-count]").textContent = itemsText;
      const savings = cart.savings();
      if (savingsRow) {
        savingsRow.hidden = savings <= 0;
        $("[data-savings]", savingsRow).textContent = savings > 0 ? money(savings) : "";
      }
      refreshLinks();

      if (focusKey) {
        const row = list.querySelector(`[data-key="${CSS.escape(focusKey)}"]`);
        const target = row && (row.querySelector(`[data-role="${focusRole}"]:not([disabled])`) || row.querySelector('[data-role="qty"]'));
        if (target) target.focus();
      }
    }

    list.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-role]");
      const row = e.target.closest("[data-key]");
      if (!btn || !row) return;
      const [id, opt] = row.dataset.key.split("::");
      const line = cart.find(id, opt);
      if (!line) return;
      if (btn.dataset.role === "inc") cart.setQty(id, opt, line.qty + 1);
      else if (btn.dataset.role === "dec") cart.setQty(id, opt, line.qty - 1);
      else if (btn.dataset.role === "remove") {
        const next = row.nextElementSibling || row.previousElementSibling;
        cart.remove(id, opt);
        const nextBtn = next && list.querySelector(`[data-key="${CSS.escape(next.dataset.key)}"] [data-role="remove"]`);
        if (nextBtn) nextBtn.focus(); else cta.focus();
      }
    });
    list.addEventListener("change", (e) => {
      if (e.target.dataset.role !== "qty") return;
      const [id, opt] = e.target.closest("[data-key]").dataset.key.split("::");
      cart.setQty(id, opt, e.target.value);
    });

    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-checkout]") || (e.target.closest("[data-cart-cta]") && cart.items.length)) {
        sentNote.hidden = false;
      }
      if (e.target.closest("[data-clear]")) {
        cart.clear();
        sentNote.hidden = true;
      }
    });

    changeListeners.push(render);
    render();
  }

  /* ---------- Start ---------- */

  cart.load();
  const domReady = new Promise((resolve) => {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", resolve);
    else resolve();
  });
  // Everything renders straight away; fresh prices follow in the background.
  domReady.then(() => {
    I.applyStatic();
    document.documentElement.classList.remove("i18n-pending");
    initHeader();
    initButtons();
    initCerts();
    initReveal();
    initChrome();
    const page = document.body.dataset.page;
    if (page === "home") initHome();
    if (page === "shop") initShop();
    if (page === "product") initProduct();
    if (page === "cart") initCart();
    refreshMrp();
  });
})();
