/* 座舱横评 · 方向 28 —— 页面交互。数据：data/cars.js；计算：lib/compare-core.js */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var DATA = window.CARS, C = window.CompareCore;
  if (!DATA || !C) return;

  var F = DATA.fields, S = DATA.sources;
  var LS = "sidebiz28.v3";
  var SCORABLE = F.filter(function (f) { return f.better; });
  var FIELD = {}, CAR = {};
  F.forEach(function (f) { FIELD[f.key] = f; });
  DATA.cars.forEach(function (c) { CAR[c.id] = c; });
  var ACCENT = { su7: "#6ea8ff", l6: "#ffb340", ex30: "#4fe0c2", p2: "#c99bff" };
  var SHORT = { price: "价格", center: "中控屏", lidar: "激光雷达", speakers: "扬声器", range: "续航", accel: "零百加速", buttons: "物理按键", ota: "OTA 升级" };
  var GROUPS = [
    { key: "screens", label: "屏幕与交互", fields: ["center", "driver", "rear", "buttons"] },
    { key: "cockpit", label: "座舱与智驾", fields: ["chip", "os", "voice", "lidar", "adas", "ota", "carplay"] },
    { key: "drive", label: "续航与性能", fields: ["range", "accel"] },
    { key: "value", label: "价格与音响", fields: ["price", "speakers"] }
  ];
  var SRC_INDEX = {};
  Object.keys(S).forEach(function (k, i) { SRC_INDEX[k] = i + 1; });

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function icon(name) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  function reduceMotion() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function marketShort(c) { if (c.market.indexOf("国际站") === 0) return "国际站"; if (c.market.indexOf("global") === 0) return "global 站"; return c.market; }
  function fmtNum(n) { return Math.round(Number(n) || 0).toLocaleString("en-US"); }
  function yuan(n) { return "¥" + fmtNum(n); }
  function countKnown(c, list) { return list.filter(function (f) { return C.val(c, f.key) !== null; }).length; }

  /* ---------- state ---------- */
  function defaultState() {
    return {
      picked: DATA.cars.map(function (c) { return c.id; }),
      diffOnly: false,
      category: "all",
      weights: { price: 3, center: 2, lidar: 2, speakers: 1, range: 2, accel: 1, buttons: 2, ota: 1 },
      quote: { car: "su7", base: 219900, options: [], discount: 0, insurance: 0, plate: 0, other: 0, taxRate: 10, nevHalf: true }
    };
  }
  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(LS));
      if (!saved || !Array.isArray(saved.picked)) return null;
      var d = defaultState();
      var picked = saved.picked.filter(function (id) { return !!CAR[id]; });
      if (picked.length < 2) return null;
      var quote = Object.assign({}, d.quote, saved.quote || {});
      quote.options = Array.isArray(quote.options) ? quote.options : [];
      if (!CAR[quote.car]) quote.car = "su7";
      if (quote.base !== null && typeof quote.base !== "undefined") quote.base = Number(quote.base) || 0;
      return {
        picked: DATA.cars.filter(function (c) { return picked.indexOf(c.id) >= 0; }).map(function (c) { return c.id; }),
        diffOnly: !!saved.diffOnly,
        category: saved.category || "all",
        weights: Object.assign({}, d.weights, saved.weights || {}),
        quote: quote
      };
    } catch (e) { return null; }
  }
  var state = load() || defaultState();
  function save() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {} }
  function picked() { return DATA.cars.filter(function (c) { return state.picked.indexOf(c.id) >= 0; }); }

  /* ---------- display helpers ---------- */
  function show(car, f) {
    var s = car.specs[f.key];
    if (!s || s.v === null || s.v === undefined) return "待核验";
    if (f.kind === "bool") return s.v ? "有" : "无";
    if (f.key === "price") return "¥" + Number(s.v).toLocaleString("en-US");
    if (f.unit && f.kind === "num") return String(s.v) + " " + f.unit + (s.cycle ? "（" + s.cycle + "）" : "");
    return String(s.v);
  }

  /* ---------- silhouette / cockpit schematics ---------- */
  function silhouetteSvg(id) {
    var body = {
      su7: '<path d="M14 74c4-12 18-17 40-21l48-17c21-11 46-16 70-15 28 1 52 10 73 25l31 10c13 4 20 10 21 18H14z" fill="currentColor" fill-opacity=".62"/><path d="M96 49c15-11 32-18 53-20 21-2 39 2 57 12l14 8H96z" fill="#050506" fill-opacity=".45"/><path d="M212 30l22 16" stroke="#050506" stroke-opacity=".35" stroke-width="2"/>',
      l6: '<path d="M14 74c4-13 19-18 43-22l41-24c15-9 37-12 68-11 36 1 62 9 84 24l29 11c12 4 18 11 19 22H14z" fill="currentColor" fill-opacity=".62"/><path d="M101 49l31-19c13-7 31-9 55-8 26 1 45 7 61 17l16 10H101z" fill="#050506" fill-opacity=".45"/><path d="M163 22v27M121 49l17-20" stroke="#050506" stroke-opacity=".35" stroke-width="2"/>',
      ex30: '<path d="M28 74c4-12 16-17 36-21l34-22c16-9 38-12 64-11 30 1 53 9 74 23l26 10c16 4 24 11 26 21H28z" fill="currentColor" fill-opacity=".62"/><path d="M104 50l29-18c13-7 30-9 51-8 24 1 42 7 57 17l14 9H104z" fill="#050506" fill-opacity=".45"/><path d="M160 24v26M122 50l16-19" stroke="#050506" stroke-opacity=".35" stroke-width="2"/>',
      p2: '<path d="M14 74c4-12 18-17 42-21l48-16c18-10 42-15 68-14 27 1 49 10 69 24l31 11c16 4 23 11 25 16H14z" fill="currentColor" fill-opacity=".62"/><path d="M99 49c14-10 30-16 51-18 22-2 41 2 59 12l14 8H99z" fill="#050506" fill-opacity=".45"/><path d="M216 30l21 16M258 48l15 10" stroke="#050506" stroke-opacity=".35" stroke-width="2"/>'
    }[id] || "";
    return '<svg viewBox="0 0 300 96" fill="none" aria-hidden="true">' + body +
      '<path d="M8 88h284" stroke="currentColor" stroke-opacity=".22" stroke-width="1.2" stroke-linecap="round"/>' +
      '<circle cx="83" cy="74" r="14" fill="#0b0b0d" stroke="currentColor" stroke-width="5.5"/><circle cx="83" cy="74" r="5" fill="currentColor" fill-opacity=".55"/>' +
      '<circle cx="228" cy="74" r="14" fill="#0b0b0d" stroke="currentColor" stroke-width="5.5"/><circle cx="228" cy="74" r="5" fill="currentColor" fill-opacity=".55"/></svg>';
  }

  function dashSvg(car) {
    var id = car.id, a = ACCENT[id] || "#f5f5f7";
    var defs = '<defs><radialGradient id="dg-' + id + '" cx="58%" cy="16%" r="78%"><stop offset="0" stop-color="' + a + '" stop-opacity=".24"/><stop offset=".55" stop-color="' + a + '" stop-opacity=".05"/><stop offset="1" stop-color="#08080a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="sg-' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '" stop-opacity=".44"/><stop offset="1" stop-color="' + a + '" stop-opacity=".12"/></linearGradient></defs>';
    var base = '<rect width="400" height="190" fill="#0a0a0d"/><rect width="400" height="190" fill="url(#dg-' + id + ')"/>' +
      '<path d="M0 122C90 98 290 96 400 118V190H0z" fill="rgba(255,255,255,.045)" stroke="rgba(255,255,255,.09)"/>' +
      '<g transform="translate(80 129)"><circle r="35" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="7"/><circle r="9" fill="rgba(255,255,255,.2)"/><path d="M-35 0h70M-6 6l-12 22M6 6l12 22" stroke="rgba(255,255,255,.2)" stroke-width="5" stroke-linecap="round" fill="none"/></g>' +
      '<path d="M146 108v38M386 108v38" stroke="rgba(255,255,255,.08)" stroke-dasharray="3 5"/>';
    var top = "", mid = "";
    if (id === "su7") {
      top = '<text x="168" y="29" font-size="9.5" fill="rgba(255,255,255,.55)" letter-spacing="1">XIAOMI HYPEROS · 25 扬声器</text>';
      mid = '<rect x="168" y="39" width="190" height="53" rx="12" fill="rgba(255,255,255,.025)" stroke="' + a + '" stroke-opacity=".6" stroke-dasharray="4 5"/>' +
        '<text x="263" y="63" text-anchor="middle" font-size="11" fill="' + a + '">中控屏尺寸待核验</text>' +
        '<text x="263" y="78" text-anchor="middle" font-size="8.5" fill="rgba(255,255,255,.42)">官方页未写明</text>' +
        '<g fill="' + a + '" fill-opacity=".55">';
      for (var i = 0; i < 6; i++) mid += '<rect x="' + (168 + i * 29) + '" y="102" width="22" height="8" rx="4"/>';
      mid += '</g><text x="168" y="124" font-size="8.5" fill="rgba(255,255,255,.45)">横向物理按键 · 支持自定义</text>';
    } else if (id === "l6") {
      top = '<text x="160" y="29" font-size="9.5" fill="rgba(255,255,255,.55)" letter-spacing="1">LI AUTO COCKPIT · 高通 8797</text>';
      mid = '<rect x="158" y="39" width="224" height="55" rx="12" fill="url(#sg-l6)" stroke="' + a + '" stroke-opacity=".68"/>' +
        '<rect x="167" y="47" width="56" height="39" rx="6" fill="rgba(0,0,0,.24)"/><rect x="229" y="47" width="60" height="39" rx="6" fill="rgba(0,0,0,.14)"/>' +
        '<text x="328" y="65" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">29″</text>' +
        '<text x="328" y="79" text-anchor="middle" font-size="8" fill="rgba(255,255,255,.62)">一体式全景屏</text>' +
        '<text x="160" y="108" font-size="8.5" fill="rgba(255,255,255,.45)">非单块中控 · 后排 21″ 4K 娱乐屏</text>';
    } else if (id === "ex30") {
      top = '<text x="160" y="29" font-size="9.5" fill="rgba(255,255,255,.55)" letter-spacing="1">GOOGLE BUILT-IN</text>';
      mid = '<rect x="214" y="38" width="80" height="98" rx="13" fill="url(#sg-ex30)" stroke="' + a + '" stroke-opacity=".68"/>' +
        '<rect x="224" y="48" width="60" height="20" rx="4" fill="rgba(0,0,0,.25)"/><rect x="224" y="73" width="60" height="7" rx="3" fill="rgba(255,255,255,.16)"/><rect x="224" y="85" width="42" height="7" rx="3" fill="rgba(255,255,255,.12)"/>' +
        '<text x="254" y="111" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">12.3″</text>' +
        '<text x="254" y="124" text-anchor="middle" font-size="8" fill="rgba(255,255,255,.6)">竖屏中控</text>' +
        '<text x="160" y="108" font-size="8.5" fill="rgba(255,255,255,.45)">3.6 s 零百 · 475 km WLTP</text>';
    } else {
      top = '<text x="152" y="29" font-size="9.5" fill="rgba(255,255,255,.55)" letter-spacing="1">ANDROID AUTOMOTIVE OS</text>';
      mid = '<rect x="152" y="58" width="82" height="35" rx="8" fill="url(#sg-p2)" stroke="' + a + '" stroke-opacity=".5"/>' +
        '<text x="193" y="79" text-anchor="middle" font-size="9.5" font-weight="600" fill="#fff">12.3″ 仪表</text>' +
        '<rect x="244" y="40" width="120" height="60" rx="11" fill="url(#sg-p2)" stroke="' + a + '" stroke-opacity=".68"/>' +
        '<rect x="253" y="49" width="102" height="10" rx="3" fill="rgba(255,255,255,.14)"/><rect x="253" y="64" width="44" height="25" rx="4" fill="rgba(0,0,0,.22)"/><rect x="303" y="64" width="52" height="25" rx="4" fill="rgba(0,0,0,.14)"/>' +
        '<text x="304" y="79" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">11.2″ 中控</text>' +
        '<text x="152" y="112" font-size="8.5" fill="rgba(255,255,255,.45)">Google Assistant · 14 扬声器</text>';
    }
    var caption = '<text x="386" y="180" text-anchor="end" font-size="8.5" fill="rgba(255,255,255,.3)">布局示意 · 非等比例</text>';
    return '<svg viewBox="0 0 400 190" role="img" aria-label="' + esc(car.name) + ' 座舱屏幕布局示意，非等比例">' + defs + base + top + mid + caption + '</svg>';
  }

  /* ---------- hero dots / glance cards / insights ---------- */
  function initHero() {
    var total = DATA.cars.length * F.length;
    var known = 0;
    DATA.cars.forEach(function (c) { known += countKnown(c, F); });
    var html = "";
    for (var i = 0; i < total; i++) html += '<i class="' + (i < known ? "on" : "") + '"></i>';
    $("coverageDots").innerHTML = html;
    Array.prototype.forEach.call(document.querySelectorAll("[data-silhouette]"), function (el) {
      el.innerHTML = silhouetteSvg(el.dataset.silhouette);
    });
  }

  function rangeFact(s) {
    if (!s || s.v === null) return '<span class="pending">待核验</span>';
    var cycle = s.cycle || "";
    if (s.cycle === "CLTC 纯电") cycle = "纯电";
    return esc(s.v + " km" + (cycle ? " · " + cycle : ""));
  }
  function osFact(s) {
    if (!s || s.v === null) return '<span class="pending">待核验</span>';
    var map = { "Xiaomi HyperOS 澎湃智能座舱": "Xiaomi HyperOS", "Android Automotive OS（Polestar 界面）": "Android Automotive" };
    return esc(map[s.v] || s.v);
  }
  function renderCarCards() {
    $("carGrid").innerHTML = DATA.cars.map(function (c, idx) {
      var a = ACCENT[c.id], known = countKnown(c, F);
      var price = c.specs.price;
      var priceHtml = price.v !== null
        ? '<div class="car-price"><strong>¥' + (price.v / 10000).toFixed(2).replace(/\.00$/, "") + '</strong><span>万起 · 官方起售价</span></div>'
        : '<div class="car-price is-pending"><strong>待核验</strong><span>' + esc(price.note || "官方页未写明") + '</span></div>';
      var facts = [
        ["续航", rangeFact(c.specs.range), c.specs.range && c.specs.range.note],
        ["中控屏", c.specs.center.v !== null ? esc(c.specs.center.v + " 英寸" + (c.id === "l6" ? " · 全景" : "")) : '<span class="pending">待核验</span>', c.specs.center.note],
        ["座舱系统", osFact(c.specs.os), c.specs.os.note]
      ];
      var dots = "";
      for (var i = 0; i < F.length; i++) dots += '<i class="' + (i < known ? "on" : "") + '"></i>';
      return '<article class="car-card reveal" style="--accent:' + a + ';--d:' + (idx * 70) + 'ms">' +
        '<div class="car-visual">' + dashSvg(c) + '</div>' +
        '<div class="car-head"><span class="car-brand" title="' + esc(c.brand + " · " + c.market) + '">' + esc(c.brand + " · " + marketShort(c)) + '</span><span class="car-tag">' + esc(c.energy) + '</span></div>' +
        '<h3 class="car-name">' + esc(c.name) + '</h3>' + priceHtml +
        '<dl class="car-facts">' + facts.map(function (f) {
          return '<div class="car-fact"><dt>' + f[0] + '</dt><dd title="' + esc(f[2] || "") + '">' + f[1] + '</dd></div>';
        }).join("") + '</dl>' +
        '<div class="car-cover"><span>已核验 ' + known + ' / ' + F.length + '</span><span class="seg-dots" aria-hidden="true">' + dots + '</span></div>' +
        '<button type="button" class="car-btn" data-bring="' + c.id + '">带入工作台对比 ' + icon("arrow") + '</button>' +
        '</article>';
    }).join("");
  }

  function renderRangeChart() {
    var groups = [
      { label: "CLTC", note: "中国测试循环", ids: ["su7", "l6"] },
      { label: "WLTP", note: "国际站口径", ids: ["ex30", "p2"] }
    ];
    var max = 1000;
    var html = "";
    groups.forEach(function (g) {
      html += '<div class="range-group"><div class="range-group-head"><span>' + g.label + '</span><em>' + g.note + '</em></div>';
      g.ids.forEach(function (id) {
        var c = CAR[id], s = c.specs.range, a = ACCENT[id], pct = Math.max(0, Math.min(100, s.v / max * 100));
        var val = s.v + ' <small>km</small>';
        html += '<div class="range-row" style="--accent:' + a + '">' +
          '<span class="range-name"><i></i>' + esc(c.name.replace(/（新一代）/, "")) + '</span>' +
          '<div class="range-track"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
          '<span class="range-val">' + val + '</span>' +
          (id === "l6" ? '<span class="range-note">纯电续航；官方另写综合续航 1250 km</span>' : '') +
          '</div>';
      });
      html += '</div>';
    });
    html += '<div class="range-axis" aria-hidden="true"><span></span><div><i>0</i><i>250</i><i>500</i><i>750</i><i>1000 km</i></div><span></span></div>';
    $("rangeChart").innerHTML = html;
  }

  function renderCoverCars() {
    var verified = 0;
    DATA.cars.forEach(function (c) { verified += countKnown(c, F); });
    var ring = document.querySelector(".ring");
    if (ring) ring.style.setProperty("--p", (verified / (DATA.cars.length * F.length) * 100).toFixed(2));
    var ringStrong = document.querySelector(".ring-in strong");
    if (ringStrong) ringStrong.textContent = String(verified);
    var ringSpan = document.querySelector(".ring-in span");
    if (ringSpan) ringSpan.textContent = "/ " + (DATA.cars.length * F.length) + " 格";
    $("coverCars").innerHTML = DATA.cars.map(function (c) {
      var known = countKnown(c, F), dots = "";
      for (var i = 0; i < F.length; i++) dots += '<i class="' + (i < known ? "on" : "") + '"></i>';
      return '<div class="cover-car" style="--accent:' + ACCENT[c.id] + '"><span>' + esc(c.name.replace(/（新一代）/, "")) + '</span><b>' + known + ' / ' + F.length + '</b><span class="seg-dots" aria-hidden="true">' + dots + '</span></div>';
    }).join("");
  }

  function renderSources() {
    $("sources").innerHTML = Object.keys(S).map(function (k, i) {
      var s = S[k];
      return '<li class="src-item" id="src-' + k + '"><span class="src-no">' + (i + 1) + '</span><div class="src-main">' +
        '<a class="src-title" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.title) + '</a>' +
        '<span class="src-meta">采集 ' + esc(s.date) + ' · 快照 ' + esc(s.snapshot || "—") + '</span></div></li>';
    }).join("");
  }

  /* ---------- proof dialog ---------- */
  var proofDialog = $("proofDialog");
  function openProof(car, field, trigger) {
    var s = car.specs[field.key];
    if (!s || s.v === null || s.v === undefined) return;
    var accent = ACCENT[car.id] || "#f5f5f7";
    proofDialog.style.setProperty("--proof-accent", accent);
    $("proofKicker").textContent = s.src && S[s.src] ? "官方原文 · 来源 [" + SRC_INDEX[s.src] + "]" : "官方原文";
    $("proofTitle").textContent = car.name + " · " + field.label;
    $("proofValue").textContent = show(car, field);
    $("proofQuote").textContent = "“" + (s.quote || "官方页面未附可引用原文") + "”";
    $("proofNote").textContent = s.note ? "备注：" + s.note : "";
    var foot = "";
    if (s.src && S[s.src]) {
      var src = S[s.src];
      foot += '<a href="' + esc(src.url) + '" target="_blank" rel="noopener noreferrer">' + esc(src.title) + ' ' + icon("external") + '</a>' +
        '<span>采集日期：' + esc(s.date || src.date) + ' · 来源编号 [' + SRC_INDEX[s.src] + ']</span>' +
        '<span>原文快照：' + esc(src.snapshot || "—") + '</span>';
    } else {
      foot += '<span>官方页未写明这一项，因此保留为「待核验」。</span>';
    }
    $("proofFoot").innerHTML = foot;
    if (typeof proofDialog.showModal === "function") {
      if (!proofDialog.open) proofDialog.showModal();
    } else {
      proofDialog.setAttribute("open", "");
    }
  }
  function initProof() {
    $("proofClose").addEventListener("click", function () { if (proofDialog.open) proofDialog.close(); else proofDialog.removeAttribute("open"); });
    proofDialog.addEventListener("click", function (e) {
      var r = proofDialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) proofDialog.close();
    });
  }

  /* ---------- picker ---------- */
  function renderPicker() {
    $("pick").innerHTML = DATA.cars.map(function (c) {
      var on = state.picked.indexOf(c.id) >= 0;
      var isNew = c.name.indexOf("（新一代）") >= 0;
      var shortName = c.name.replace(/（新一代）/, "");
      var meta = isNew ? "新一代 · " + c.energy : c.energy + " · " + marketShort(c);
      return '<label class="pick' + (on ? " on" : "") + '" style="--accent:' + ACCENT[c.id] + '" title="' + esc(c.name + " · " + c.energy + " · " + marketShort(c)) + '">' +
        '<input type="checkbox" value="' + c.id + '"' + (on ? " checked" : "") + '>' +
        '<span class="pick-dot" aria-hidden="true"></span>' +
        '<span class="pick-copy"><span class="pick-name">' + esc(shortName) + '</span><span class="pick-meta">' + esc(meta) + '</span></span>' +
        '<span class="pick-check" aria-hidden="true">' + icon("check") + '</span></label>';
    }).join("");
    $("pick").addEventListener("change", function (e) {
      var input = e.target;
      if (!input || input.type !== "checkbox") return;
      var ids = Array.prototype.filter.call($("pick").querySelectorAll("input"), function (x) { return x.checked; }).map(function (x) { return x.value; });
      if (ids.length < 2) {
        input.checked = true;
        $("pickMsg").textContent = "至少保留 2 款车才能横评。";
        return;
      }
      $("pickMsg").textContent = "";
      state.picked = DATA.cars.filter(function (c) { return ids.indexOf(c.id) >= 0; }).map(function (c) { return c.id; });
      syncPickUI();
      save();
      renderTable();
      renderScores();
    });
  }
  function syncPickUI() {
    Array.prototype.forEach.call($("pick").querySelectorAll(".pick"), function (label) {
      var input = label.querySelector("input");
      label.classList.toggle("on", !!(input && input.checked));
    });
  }

  /* ---------- table ---------- */
  function cellHtml(c, f) {
    var s = c.specs[f.key];
    if (!s || s.v === null || s.v === undefined) {
      var note = s && s.note && s.note !== "官方页未写明" ? '<span class="cell-note">' + esc(s.note) + '</span>' : "";
      return '<td class="pending-cell"><span class="tag-pending">待核验</span>' + note + '</td>';
    }
    var val = show(c, f);
    var cls = "cell-val" + (f.key === "price" ? " cell-price" : "");
    var valHtml = f.kind === "bool"
      ? '<span class="' + cls + ' bool-' + (s.v ? "yes" : "no") + '">' + esc(val) + '</span>'
      : '<span class="' + cls + '">' + esc(val) + '</span>';
    var srcHtml = s.src && S[s.src]
      ? '<button type="button" class="src-btn" data-src-car="' + c.id + '" data-src-field="' + f.key + '" aria-label="原文 [' + SRC_INDEX[s.src] + ']：查看 ' + esc(c.name + " " + f.label) + ' 的官方原文">原文 [' + SRC_INDEX[s.src] + ']</button>'
      : "";
    var noteHtml = s.note ? '<span class="cell-note">' + esc(s.note) + '</span>' : "";
    return '<td>' + valHtml + srcHtml + noteHtml + '</td>';
  }

  function renderTable() {
    var cars = picked();
    var cat = state.category || "all";
    var rowsCount = 0, known = 0, total = cars.length * F.length;
    cars.forEach(function (c) { known += countKnown(c, F); });
    $("specCount").textContent = "已核验 " + known + " / " + total + " 格";
    var html = '<caption class="sr-only">车型参数并排对比，每一格可展开官方出处</caption><thead><tr><th scope="col">参数</th>' +
      cars.map(function (c) { return '<th scope="col">' + esc(c.name) + '<span class="th-sub">' + esc(c.energy + " · " + marketShort(c)) + '</span></th>'; }).join("") + '</tr></thead><tbody>';
    var ri = 0;
    GROUPS.forEach(function (g) {
      if (cat !== "all" && cat !== g.key) return;
      var rows = g.fields.map(function (k) { return FIELD[k]; }).filter(function (f) {
        if (!state.diffOnly) return true;
        var vals = cars.map(function (c) { return C.show(c, f); });
        return vals.some(function (v) { return v !== vals[0]; });
      });
      if (!rows.length) return;
      html += '<tr class="group-row"><th colspan="' + (cars.length + 1) + '" scope="colgroup">' + esc(g.label) + '</th></tr>';
      rows.forEach(function (f) {
        html += '<tr style="--ri:' + (ri++) + '"><th scope="row">' + esc(f.label) + '</th>' + cars.map(function (c) { return cellHtml(c, f); }).join("") + '</tr>';
        rowsCount++;
      });
    });
    if (!rowsCount) html += '<tr class="empty-row"><td colspan="' + (cars.length + 1) + '">当前筛选下没有可显示的参数行。</td></tr>';
    html += '</tbody>';
    $("spec").innerHTML = html;
  }

  /* ---------- weights & scores ---------- */
  function renderWeights() {
    $("weights").innerHTML = SCORABLE.map(function (f) {
      var w = Number(state.weights[f.key]) || 0;
      return '<div class="wt"><label for="w-' + f.key + '" title="' + esc(f.label) + '">' + esc(SHORT[f.key] || f.label) + '</label>' +
        '<input type="range" min="0" max="5" step="1" id="w-' + f.key + '" value="' + w + '" style="--p:' + (w / 5 * 100) + '%" aria-valuetext="权重 ' + w + '">' +
        '<output for="w-' + f.key + '">' + w + '</output></div>';
    }).join("");
    $("weights").addEventListener("input", function (e) {
      var el = e.target;
      if (!el || el.type !== "range") return;
      var key = el.id.replace(/^w-/, "");
      var v = Number(el.value) || 0;
      state.weights[key] = v;
      el.style.setProperty("--p", (v / 5 * 100) + "%");
      el.setAttribute("aria-valuetext", "权重 " + v);
      var out = el.parentNode.querySelector("output");
      if (out) out.textContent = String(v);
      save();
      renderScores();
    });
  }

  function radarSvg(cars, dims) {
    var keys = Object.keys(dims).filter(function (k) { return !dims[k].skipped; });
    if (keys.length < 3) return '<p class="table-note">可比较的维度少于 3 个，雷达图不画。</p>';
    var W = 400, H = 326, cx = 200, cy = 160, R = 108, n = keys.length;
    function pt(i, r) { var ang = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]; }
    var g = "";
    [0.25, 0.5, 0.75, 1].forEach(function (t) {
      g += '<polygon points="' + keys.map(function (_, i) { return pt(i, R * t).map(function (x) { return x.toFixed(1); }).join(","); }).join(" ") + '" fill="none" stroke="rgba(255,255,255,' + (t === 1 ? ".17" : ".09") + ')" stroke-width="' + (t === 1 ? 1.2 : 0.8) + '"/>';
    });
    keys.forEach(function (k, i) {
      var p = pt(i, R), q = pt(i, R + 24);
      g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="rgba(255,255,255,.09)" stroke-width=".8"/>';
      var anchor = Math.abs(q[0] - cx) < 8 ? "middle" : (q[0] > cx ? "start" : "end");
      g += '<text x="' + q[0].toFixed(1) + '" y="' + q[1].toFixed(1) + '" text-anchor="' + anchor + '" dominant-baseline="middle" font-size="11" fill="#a1a1a6">' + esc(SHORT[k] || dims[k].label) + '</text>';
    });
    cars.forEach(function (c) {
      var col = ACCENT[c.id] || "#f5f5f7";
      var segs = [], cur = [];
      keys.forEach(function (k, i) {
        var s = dims[k].scores[c.id];
        if (s === undefined) { if (cur.length) { segs.push(cur); cur = []; } }
        else cur.push({ i: i, s: s });
      });
      if (cur.length) segs.push(cur);
      segs.forEach(function (sg) {
        if (sg.length >= 2) {
          var pts = sg.map(function (o) { var p = pt(o.i, R * o.s / 10); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
          if (sg.length === n) g += '<polygon points="' + pts + '" fill="' + col + '" fill-opacity=".1" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"/>';
          else g += '<polyline points="' + pts + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
        }
      });
      keys.forEach(function (k, i) {
        var s = dims[k].scores[c.id];
        if (s !== undefined) {
          var p = pt(i, R * s / 10);
          g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" fill="' + col + '" stroke="#0e0e11" stroke-width="1.2"/>';
        }
      });
    });
    var legend = cars.map(function (c) { return '<span><i style="background:' + (ACCENT[c.id] || "#f5f5f7") + '"></i>' + esc(c.name) + '</span>'; }).join("");
    var label = "所选车型在可比较维度上的雷达图：" + cars.map(function (c) { return c.name; }).join("、") + "；缺数据的维度不画点";
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + g + '</svg><div class="legend">' + legend + '</div><p class="table-note">缺数据的维度不画点、线条断开，不当作 0 分。</p>';
  }

  function renderScores() {
    var cars = picked();
    var dims = C.dimScores(cars, F);
    var res = cars.map(function (c) {
      var w = C.weighted(c.id, dims, state.weights);
      return { c: c, score: w.score, coverage: w.coverage };
    });
    res.sort(function (a, b) {
      var av = a.score === null ? -1 : a.score, bv = b.score === null ? -1 : b.score;
      if (bv !== av) return bv - av;
      return DATA.cars.indexOf(a.c) - DATA.cars.indexOf(b.c);
    });
    $("scores").innerHTML = res.map(function (r, i) {
      var pct = r.score === null ? 0 : r.score * 10;
      return '<li class="score-row" style="--accent:' + ACCENT[r.c.id] + ';animation-delay:' + (i * 55) + 'ms">' +
        '<span class="score-rank">' + String(i + 1).padStart(2, "0") + '</span>' +
        '<span class="score-name"><i aria-hidden="true"></i>' + esc(r.c.name) + '</span>' +
        '<span class="score-val">' + (r.score === null ? "—" : r.score.toFixed(1)) + '</span>' +
        '<span class="score-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span>' +
        '<span class="score-cov' + (r.coverage < 60 ? " low" : "") + '">数据覆盖 ' + r.coverage + '%</span></li>';
    }).join("");
    var skipped = Object.keys(dims).filter(function (k) { return dims[k].skipped && (Number(state.weights[k]) || 0) > 0; }).map(function (k) { return dims[k].label + "：" + dims[k].skipped; });
    $("skipNote").textContent = skipped.length ? "本次不计分的维度：" + skipped.join("；") : "所有加权维度都参与了计分。";
    $("radar").innerHTML = radarSvg(cars, dims);
  }

  /* ---------- quote calculator ---------- */
  var totalRaf = null;
  function setTotal(to, from, animate) {
    var el = $("qTotal");
    if (totalRaf) cancelAnimationFrame(totalRaf);
    if (!animate || reduceMotion() || from === to) { el.textContent = fmtNum(to); return; }
    var start = performance.now(), dur = 430, delta = to - from;
    function tick(now) {
      var t = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - t, 3);
      el.textContent = fmtNum(from + delta * e);
      if (t < 1) totalRaf = requestAnimationFrame(tick); else el.textContent = fmtNum(to);
    }
    totalRaf = requestAnimationFrame(tick);
  }
  function renderQuoteCarSelect() {
    $("qCar").innerHTML = DATA.cars.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join("");
  }
  function renderQuoteOptions() {
    var q = state.quote;
    if (!q.options.length) {
      $("qOpts").innerHTML = '<p class="opt-empty">还没有选装。点击右上角「添加选装」，把官方选装包和价格填进来。</p>';
      return;
    }
    $("qOpts").innerHTML = q.options.map(function (o, i) {
      return '<div class="opt-row"><label class="sr-only" for="on-' + i + '">选装名称 ' + (i + 1) + '</label>' +
        '<input id="on-' + i + '" data-i="' + i + '" data-k="name" type="text" value="' + esc(o.name) + '" placeholder="选装名称">' +
        '<label class="sr-only" for="op-' + i + '">选装价格 ' + (i + 1) + '</label>' +
        '<input id="op-' + i + '" data-i="' + i + '" data-k="price" type="number" min="0" step="100" inputmode="numeric" value="' + esc(o.price) + '" placeholder="价格 ¥">' +
        '<button type="button" class="icon-btn" data-del="' + i + '" aria-label="删除第 ' + (i + 1) + ' 项选装">' + icon("close") + '</button></div>';
    }).join("");
  }
  function renderQuote(animate) {
    var q = state.quote, car = CAR[q.car] || DATA.cars[0];
    $("qCar").value = car.id;
    var p = car.specs.price;
    if (p && p.v !== null) {
      $("qHint").innerHTML = '官方页写的是「' + esc(p.quote) + '」' +
        (p.src && S[p.src] ? ' <button type="button" class="src-btn" data-qsrc="price" aria-label="原文 [' + SRC_INDEX[p.src] + ']：查看官方起售价原文">原文 [' + SRC_INDEX[p.src] + ']</button>' : '') +
        '，采集 ' + esc(p.date) + '。价格以官方为准。';
    } else {
      $("qHint").textContent = "这款车的官方人民币价格待核验，请按你拿到的官方报价填写。";
    }
    $("qBase").value = q.base === null || typeof q.base === "undefined" ? "" : q.base;
    ["discount", "insurance", "plate", "other"].forEach(function (k) { $("q-" + k).value = q[k] || 0; });
    $("qRate").value = q.taxRate;
    $("qHalf").checked = !!q.nevHalf;
    $("qCarName").textContent = car.name;
    renderQuoteOptions();
    calc(!!animate);
  }
  function calc(animate) {
    var q = state.quote;
    var r = C.total({ base: q.base, options: q.options, discount: q.discount, insurance: q.insurance, plate: q.plate, other: q.other, taxRate: (Number(q.taxRate) || 0) / 100, vatDivisor: DATA.tax.vatDivisor, nevHalf: q.nevHalf, cap: DATA.tax.cap });
    var prev = state.lastTotal && typeof state.lastTotal.total === "number" ? state.lastTotal.total : r.total;
    state.lastTotal = r;
    setTotal(r.total, prev, animate);
    $("qWarn").textContent = q.base === null || Number(q.base) <= 0 ? "还没填车价，落地价按 0 计算。" : "";
    var total = r.total || 0;
    var widths = total > 0 ? [r.car / total * 100, r.tax / total * 100, r.fees / total * 100] : [0, 0, 0];
    var mixEls = $("qMix").querySelectorAll("i");
    for (var i = 0; i < 3; i++) mixEls[i].style.width = widths[i].toFixed(2) + "%";
    $("qMixLegend").innerHTML =
      '<span><i style="background:#1d1d1f"></i>车价 ' + yuan(r.car) + '</span>' +
      '<span><i style="background:#0a84ff"></i>购置税 ' + yuan(r.tax) + '</span>' +
      '<span><i style="background:#c7c7cc"></i>保险/上牌/其他 ' + yuan(r.fees) + '</span>';
    var lines = [
      { l: "车价（含选装、减优惠）", v: yuan(r.car), cls: "" },
      { l: "其中选装合计", v: yuan(r.options), cls: "is-sub" },
      { l: "购置税计税价（÷ " + DATA.tax.vatDivisor + "）", v: yuan(r.taxBase), cls: "is-sub" },
      { l: "购置税全额（" + (Number(q.taxRate) || 0) + "%）", v: yuan(r.fullTax), cls: "is-sub" },
      { l: q.nevHalf ? "新能源减半减免（封顶 " + yuan(DATA.tax.cap) + "）" : "新能源购置税减半（未启用）", v: q.nevHalf ? "−" + yuan(r.reduction) : "—", cls: "is-sub" + (q.nevHalf && r.reduction > 0 ? " is-negative" : "") },
      { l: "应缴购置税", v: yuan(r.tax), cls: "" },
      { l: "保险 + 上牌 + 其他", v: yuan(r.fees), cls: "" },
      { l: "估算落地价", v: yuan(r.total), cls: "is-total" }
    ];
    $("qLines").innerHTML = lines.map(function (x) {
      return '<div class="rline ' + x.cls + '"><span>' + esc(x.l) + '</span><b>' + esc(x.v) + '</b></div>';
    }).join("");
    save();
  }
  function bindQuote() {
    $("quoteForm").addEventListener("submit", function (e) { e.preventDefault(); });
    $("qCar").addEventListener("change", function () {
      var c = CAR[$("qCar").value];
      if (!c) return;
      state.quote.car = c.id;
      state.quote.base = c.specs.price.v;
      renderQuote(false);
    });
    $("qBase").addEventListener("input", function () {
      state.quote.base = $("qBase").value === "" ? null : Number($("qBase").value);
      calc(true);
    });
    ["discount", "insurance", "plate", "other"].forEach(function (k) {
      $("q-" + k).addEventListener("input", function () { state.quote[k] = Number($("q-" + k).value) || 0; calc(true); });
    });
    $("qRate").addEventListener("input", function () { state.quote.taxRate = Number($("qRate").value) || 0; calc(true); });
    $("qHalf").addEventListener("change", function () { state.quote.nevHalf = $("qHalf").checked; calc(true); });
    $("qHint").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-qsrc]");
      if (!btn) return;
      var car = CAR[state.quote.car];
      openProof(car, FIELD.price, btn);
    });
    $("qOpts").addEventListener("input", function (e) {
      var t = e.target;
      if (!t || t.dataset.i === undefined) return;
      var i = Number(t.dataset.i);
      if (!state.quote.options[i]) return;
      state.quote.options[i][t.dataset.k] = t.dataset.k === "price" ? (Number(t.value) || 0) : t.value;
      calc(true);
    });
    $("qOpts").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-del]");
      if (!btn) return;
      state.quote.options.splice(Number(btn.dataset.del), 1);
      renderQuoteOptions();
      calc(true);
    });
    $("qAdd").addEventListener("click", function () {
      state.quote.options.push({ name: "新选装", price: 0 });
      renderQuoteOptions();
      calc(true);
      var first = $("qOpts").querySelector('input[data-k="name"]');
      if (first && state.quote.options.length === 1) { first.focus(); first.select(); }
    });
  }

  /* ---------- export / toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2800);
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 600);
    $("toast").textContent = "已导出 " + name + " · " + new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" }) + " 上海时间";
    $("toast").classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $("toast").classList.remove("show"); }, 3200);
  }
  function quoteMd() {
    var q = state.quote, r = state.lastTotal || C.total({ base: q.base, options: q.options, discount: q.discount, insurance: q.insurance, plate: q.plate, other: q.other, taxRate: (Number(q.taxRate) || 0) / 100, vatDivisor: DATA.tax.vatDivisor, nevHalf: q.nevHalf, cap: DATA.tax.cap });
    var car = CAR[q.car] || DATA.cars[0];
    return "\n\n## 落地价估算：" + car.name + "\n\n- 车价（含选装、减优惠）：" + yuan(r.car) +
      "\n- 应缴购置税：" + yuan(r.tax) + "（全额 " + yuan(r.fullTax) + "，新能源减半 " + yuan(r.reduction) + "）" +
      "\n- 保险/上牌/其他：" + yuan(r.fees) + "\n- **估算落地价：" + yuan(r.total) + "**" +
      "\n\n> 价格以官方为准；税率 " + q.taxRate + "% 为建议默认值；计税价按 ÷1.13 换算为推断。本表不构成购车建议。\n";
  }
  function bindExport() {
    $("expCsv").addEventListener("click", function () {
      download("ev-compare-28.csv", C.toCSV(picked(), F, S), "text/csv;charset=utf-8");
    });
    $("expMd").addEventListener("click", function () {
      var src = "\n\n## 出处\n\n" + Object.keys(S).map(function (k) { return "[" + SRC_INDEX[k] + "] " + S[k].title + " " + S[k].url + "（采集 " + S[k].date + "）"; }).join("\n");
      download("ev-compare-28.md", "# 横评对比（" + DATA.version + "）\n\n" + C.toMarkdown(picked(), F) + quoteMd() + src, "text/markdown;charset=utf-8");
    });
    $("expJson").addEventListener("click", function () {
      download("ev-compare-28.json", JSON.stringify({ exportedAt: new Date().toISOString(), dataVersion: DATA.version, picked: state.picked, weights: state.weights, quote: state.quote, total: state.lastTotal }, null, 2), "application/json");
    });
    $("reset").addEventListener("click", function () {
      try { localStorage.removeItem(LS); } catch (e) {}
      location.reload();
    });
  }

  /* ---------- navigation / reveal / wiring ---------- */
  function initNav() {
    var nav = $("siteNav"), toggle = $("navToggle");
    function onScroll() {
      nav.classList.toggle("scrolled", window.scrollY > 18);
      var ids = ["glance", "lab", "insights", "quote", "world", "method"], current = "";
      var y = window.scrollY + 150;
      ids.forEach(function (id) { var el = $(id); if (el && el.offsetTop <= y) current = id; });
      Array.prototype.forEach.call(nav.querySelectorAll(".nav-links a"), function (a) {
        a.classList.toggle("active", a.getAttribute("href") === "#" + current);
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "收起导航" : "展开导航");
    });
    Array.prototype.forEach.call(nav.querySelectorAll(".nav-links a"), function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); });
    });
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target)) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  function initReveal() {
    var els = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window) || reduceMotion()) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  function bringToLab(id) {
    if (state.picked.indexOf(id) < 0) {
      state.picked = DATA.cars.filter(function (c) { return c.id === id || state.picked.indexOf(c.id) >= 0; }).map(function (c) { return c.id; });
      var input = $("pick").querySelector('input[value="' + id + '"]');
      if (input) input.checked = true;
      syncPickUI(); save(); renderTable(); renderScores();
      toast("已把 " + CAR[id].name + " 带入工作台");
    }
    var lab = $("lab");
    if (lab) lab.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
  }

  function initEvents() {
    $("spec").addEventListener("click", function (e) {
      var btn = e.target.closest(".src-btn");
      if (!btn) return;
      var car = CAR[btn.dataset.srcCar], f = FIELD[btn.dataset.srcField];
      if (car && f) openProof(car, f, btn);
    });
    $("catFilter").addEventListener("click", function (e) {
      var btn = e.target.closest(".seg");
      if (!btn) return;
      state.category = btn.dataset.cat;
      Array.prototype.forEach.call($("catFilter").querySelectorAll(".seg"), function (b) {
        var on = b === btn;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      save();
      renderTable();
    });
    $("diffOnly").checked = !!state.diffOnly;
    $("diffOnly").addEventListener("change", function () {
      state.diffOnly = $("diffOnly").checked;
      save();
      renderTable();
    });
    Array.prototype.forEach.call($("catFilter").querySelectorAll(".seg"), function (b) {
      var on = b.dataset.cat === (state.category || "all");
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    $("carGrid").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-bring]");
      if (btn) bringToLab(btn.dataset.bring);
    });
  }

  /* ---------- init ---------- */
  initHero();
  renderCarCards();
  renderRangeChart();
  renderCoverCars();
  renderSources();
  renderPicker();
  renderWeights();
  renderTable();
  renderScores();
  renderQuoteCarSelect();
  renderQuote(false);
  bindQuote();
  bindExport();
  initProof();
  initEvents();
  initNav();
  initReveal();

  window.__app28 = { state: state, calc: calc, renderAll: function () { renderTable(); renderScores(); } };
})();
