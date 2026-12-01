/* =========================================================================
   사돈일보 에디터 — 상태 · 렌더 · 사진 · 저장 · 내보내기
   ========================================================================= */
(function () {
  "use strict";

  var LS_KEY = "sgy_newspaper_v3";
  var PAGE_W = 1587, PAGE_H = 1122;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------------- 상태 */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function isPlain(o) { return o && typeof o === "object" && !Array.isArray(o); }

  function deepMerge(base, over) {
    if (Array.isArray(base)) return Array.isArray(over) ? over : base;
    if (!isPlain(base)) return over === undefined ? base : over;
    var out = {};
    Object.keys(base).forEach(function (k) { out[k] = base[k]; });
    if (isPlain(over)) {
      Object.keys(over).forEach(function (k) {
        out[k] = k in base ? deepMerge(base[k], over[k]) : over[k];
      });
    }
    return out;
  }

  function getPath(obj, path) {
    var parts = path.split(".");
    var cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function setPath(obj, path, val) {
    var parts = path.split(".");
    var cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var k = parts[i];
      if (cur[k] == null || typeof cur[k] !== "object") cur[k] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = val;
  }

  var doc = clone(window.SGY_DEFAULT);

  function loadSaved() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return deepMerge(clone(window.SGY_DEFAULT), parsed);
    } catch (e) {
      return null;
    }
  }

  var saved = loadSaved();
  if (saved) doc = saved;

  /* ---------------------------------------------------------------- 유틸 */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }

  /* -------------------------------------------------------------- 사진 처리 */
  var AVATAR_DEFAULT = "assets/av-3.png";

  function resolvePhoto(path) {
    var v = getPath(doc, path);
    if (v && typeof v === "object") return v;
    if (typeof v === "string" && v) return { src: v, srcBW: null, bw: false };
    return null;
  }

  function photoSrc(p) {
    if (!p) return "";
    if (p.bw && p.srcBW) return p.srcBW;
    return p.src || "";
  }

  function bgUrl(src) {
    return src ? 'url("' + src + '")' : "";
  }

  function renderPhotos() {
    /* 지면 사진: object-fit 대신 background-size:cover (html2canvas 호환) */
    $$("[data-photo]").forEach(function (fig) {
      var p = resolvePhoto(fig.getAttribute("data-photo"));
      var box = fig.querySelector(".ph-img");
      if (!box) return;
      var src = photoSrc(p);
      var want = bgUrl(src);
      if (box.style.backgroundImage !== want) box.style.backgroundImage = want;
      fig.classList.toggle("is-empty", !src);
    });

    $$("[data-thumb]").forEach(function (img) {
      var p = resolvePhoto(img.getAttribute("data-thumb"));
      var src = photoSrc(p);
      if (src) img.setAttribute("src", src); else img.removeAttribute("src");
    });
  }

  /* 흑백 변환본이 없으면 브라우저에서 만들어 둔다 (PDF/PNG 필터 미지원 대비) */
  function makeBW(src) {
    return new Promise(function (res) {
      if (!src) return res(null);
      var img = new Image();
      img.onload = function () {
        try {
          var w = img.naturalWidth, h = img.naturalHeight;
          var c = document.createElement("canvas");
          c.width = w; c.height = h;
          var ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0);
          var data = ctx.getImageData(0, 0, w, h);
          var d = data.data;
          for (var i = 0; i < d.length; i += 4) {
            var v = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
            d[i] = d[i + 1] = d[i + 2] = v;
          }
          ctx.putImageData(data, 0, 0);
          res(c.toDataURL("image/jpeg", 0.86));
        } catch (e) { res(null); }
      };
      img.onerror = function () { res(null); };
      img.src = src;
    });
  }

  function ensureBW(photo) {
    if (!photo || photo.srcBW || !photo.src) return Promise.resolve(false);
    return makeBW(photo.src).then(function (bw) {
      if (!bw) return false;
      photo.srcBW = bw;
      return true;
    });
  }

  function readImage(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); res(img); };
      img.onerror = function (e) { URL.revokeObjectURL(url); rej(e); };
      img.src = url;
    });
  }

  function processImage(file) {
    var MAX = 1000, Q = 0.82;
    return readImage(file).then(function (img) {
      var w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
      var scale = Math.min(1, MAX / Math.max(w0, h0));
      var w = Math.max(1, Math.round(w0 * scale)), h = Math.max(1, Math.round(h0 * scale));
      var c = document.createElement("canvas");
      c.width = w; c.height = h;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      var src = c.toDataURL("image/jpeg", Q);
      var srcBW = null;
      try {
        var data = ctx.getImageData(0, 0, w, h);
        var d = data.data;
        for (var i = 0; i < d.length; i += 4) {
          var v = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
          d[i] = d[i + 1] = d[i + 2] = v;
        }
        ctx.putImageData(data, 0, 0);
        srcBW = c.toDataURL("image/jpeg", Q);
      } catch (e) { srcBW = null; }
      return { src: src, srcBW: srcBW };
    });
  }

  function setPhotoAt(path, src, srcBW) {
    var cur = getPath(doc, path);
    if (cur && typeof cur === "object") {
      cur.src = src;
      cur.srcBW = srcBW || null;
    } else {
      setPath(doc, path, src);
    }
  }

  /* -------------------------------------------------------------- 텍스트 */
  function renderText() {
    $$("[data-out]").forEach(function (el) {
      var v = getPath(doc, el.getAttribute("data-out"));
      var txt = v == null ? "" : String(v);
      if (el.textContent === txt) return;
      /* 본문은 문단 나눔을 <br>로 (text-wrap: pretty 를 살리기 위해 pre-line 대신) */
      if (el.classList.contains("body") && txt.indexOf("\n") >= 0) {
        el.innerHTML = esc(txt).replace(/\n/g, "<br />");
      } else {
        el.textContent = txt;
      }
    });
  }

  /* 고정된 지면 칸에 맞춰 글자 크기를 줄인다 */
  function fitText(el, minRatio) {
    minRatio = minRatio || 0.56;
    el.style.fontSize = "";
    var base = parseFloat(getComputedStyle(el).fontSize);
    if (!base) return;
    var size = base;
    var guard = 0;
    var TOL = 2.5;
    while (guard++ < 90) {
      var overH = el.scrollHeight - el.clientHeight > TOL;
      if (!overH) break;
      size -= Math.max(0.5, base * 0.03);
      if (size < base * minRatio) { size = base * minRatio; el.style.fontSize = size + "px"; break; }
      el.style.fontSize = size + "px";
    }
  }

  function fitAll() {
    $$("[data-fit]").forEach(function (el) {
      if (!el.textContent.trim()) return;
      fitText(el);
    });
  }

  /* -------------------------------------------------------------- 목록 */
  function lines(v) {
    return String(v || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function renderLists() {
    var agenda = $("#listAgenda"), plan = $("#listPlan");
    if (agenda) agenda.innerHTML = lines(doc.p2.prep.agenda).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    if (plan) plan.innerHTML = lines(doc.p2.prep.plan).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
  }

  /* -------------------------------------------------------------- 가계도 */
  function nodeHTML(m, isStar) {
    if (!m) return "";
    var src = m.photo || AVATAR_DEFAULT;
    var star = m.star;
    return '<div class="node' + (star ? " star" : "") + '">' +
      (star ? '<span class="star-ring"></span>' : "") +
      '<div class="av" style="background-image:url(&quot;' + esc(src) + '&quot;)"></div>' +
      '<div class="rl">' + esc(m.role || "") + "</div>" +
      '<div class="nm">' + esc(m.name || "") + "</div>" +
      '<div class="dt">' + (m.birth ? "(" + esc(m.birth) + ")" : "") + "</div>" +
      (star ? '<div class="star-tag">★ 오늘의 주인공</div>' : "") +
      "</div>";
  }

  function pairHTML(a, b) {
    if (!b || !(b.name || b.birth)) return nodeHTML(a);
    return '<div class="pair">' + nodeHTML(a) +
      '<div class="pair-line"><span>부부</span></div>' + nodeHTML(b) + "</div>";
  }

  function kidsHTML(list) {
    if (!list || !list.length) return "";
    var bus = new Array(list.length + 1).join("<i></i>");
    return '<div class="conn-stem"><span>자녀</span></div>' +
      '<div class="conn-bus">' + bus + "</div>" +
      '<div class="conn-kids">' + list.map(function (c) {
        var inner = pairHTML(c, c.spouse);
        if (c.kids && c.kids.length) {
          inner += '<div class="conn-stem"></div>' +
            '<div class="conn-bus">' + new Array(c.kids.length + 1).join("<i></i>") + "</div>" +
            '<div class="conn-kids">' + c.kids.map(function (k) {
              return '<div class="slot">' + nodeHTML(k) + "</div>";
            }).join("") + "</div>";
        }
        return '<div class="slot">' + inner + "</div>";
      }).join("") + "</div>";
  }

  function renderTrees() {
    ["groom", "bride"].forEach(function (side) {
      var host = $(side === "groom" ? "#treeGroom" : "#treeBride");
      if (!host) return;
      var t = doc.p2.tree[side];
      var n = (t.children || []).length;
      var av = n >= 5 ? 56 : n === 4 ? 64 : n === 3 ? 72 : 92;
      host.style.setProperty("--av", av + "px");
      host.innerHTML =
        '<div class="tree-name">' + esc(t.name || "") + "</div>" +
        '<div class="tree-row pair">' + nodeHTML(t.father) +
        '<div class="pair-line"><span>부부</span></div>' + nodeHTML(t.mother) + "</div>" +
        kidsHTML(t.children || []);
    });
  }

  /* -------------------------------------------------------------- 패널 동기화 */
  function syncInputs() {
    $$("[data-in]").forEach(function (el) {
      var v = getPath(doc, el.getAttribute("data-in"));
      el.value = v == null ? "" : String(v);
    });
    $$("[data-bwtoggle]").forEach(function (b) {
      var p = resolvePhoto(b.getAttribute("data-bwtoggle"));
      b.classList.toggle("on", !!(p && p.bw));
    });
  }

  /* 가계도 편집 UI */
  function sideEditor(side) {
    var t = doc.p2.tree[side];
    var base = "p2.tree." + side;
    var label = side === "groom" ? "신랑측" : "신부측";
    var h = '<div class="tree-editor" data-side="' + side + '">';
    h += "<h4>" + label + " · 부모님</h4>";
    h += '<div class="member"><div class="grid">' +
      '<input type="text" data-in="' + base + '.father.name" placeholder="아버지 이름" />' +
      '<input type="text" data-in="' + base + '.father.birth" placeholder="생년월일" />' +
      '<input type="text" data-in="' + base + '.mother.name" placeholder="어머니 이름" />' +
      '<input type="text" data-in="' + base + '.mother.birth" placeholder="생년월일" />' +
      "</div></div>";

    h += "<h4>가족 이름표</h4>";
    h += '<div class="member"><div class="grid one"><input type="text" data-in="' + base + '.name" placeholder="예: [하늘이네]" /></div></div>';

    h += "<h4>" + label + " · 자녀</h4>";
    (t.children || []).forEach(function (c, i) {
      var p = base + ".children." + i;
      h += '<div class="member">';
      h += '<div class="mtop"><span class="grow">' + (c.name || "자녀 " + (i + 1)) + "</span>" +
        '<label class="star-check"><input type="checkbox" data-star="' + p + '" ' + (c.star ? "checked" : "") + ' /> 오늘의 주인공</label>' +
        '<button class="chip ghost" data-del-child="' + p + '">삭제</button></div>';
      h += '<div class="grid">' +
        '<input type="text" data-in="' + p + '.name" placeholder="이름" />' +
        '<input type="text" data-in="' + p + '.role" placeholder="호칭 (형·언니 등)" />' +
        '<input type="text" data-in="' + p + '.birth" placeholder="생년월일" />' +
        '<input type="text" data-in="' + p + '.spouse.name" placeholder="배우자 이름(없으면 비움)" />' +
        "</div>";
      h += '<div class="grid one"><input type="text" data-in="' + p + '.spouse.birth" placeholder="배우자 생년월일" /></div>';
      h += '<div class="ph-ctl"><div class="ph-thumb"><img data-thumb="' + p + '.photo" alt="" /></div>' +
        '<div class="btns"><button class="chip" data-pick="' + p + '.photo">사진</button>' +
        '<button class="chip ghost" data-clear="' + p + '.photo">비우기</button></div></div>';

      if (c.kids && c.kids.length) {
        c.kids.forEach(function (k, j) {
          var kp = p + ".kids." + j;
          h += '<div class="sub-member"><div class="mtop"><span class="grow">조카 ' + (j + 1) + "</span>" +
            '<button class="chip ghost" data-del-kid="' + kp + '">삭제</button></div>' +
            '<div class="grid"><input type="text" data-in="' + kp + '.name" placeholder="이름" />' +
            '<input type="text" data-in="' + kp + '.birth" placeholder="생년월일" /></div></div>';
        });
      }
      h += '<div class="addrow"><button class="chip" data-add-kid="' + p + '">+ 조카 추가</button></div>';
      h += "</div>";
    });
    h += '<div class="addrow"><button class="chip" data-add-child="' + base + '">+ 자녀 추가</button></div>';

    h += "<h4>한 줄 TMI</h4>";
    h += '<div class="member"><div class="grid one"><input type="text" data-in="' + base + '.tmiTitle" placeholder="예: 김家네 한 줄 TMI" /></div>' +
      '<div class="grid one" style="grid-template-columns:1fr"><textarea data-in="' + base + '.tmi" rows="4"></textarea></div></div>';
    h += "</div>";
    return h;
  }

  function renderTreeEditor() {
    var host = $("#treeEditor");
    if (!host) return;
    host.innerHTML = sideEditor("groom") + sideEditor("bride");
    bindInputs(host);
    renderPhotos();
    syncInputsIn(host);
  }

  /* -------------------------------------------------------------- 렌더 */
  var treeSig = "";
  var rafId = null;

  function renderNow() {
    renderText();
    renderPhotos();
    renderLists();
    var sig = JSON.stringify(doc.p2.tree);
    if (sig !== treeSig) { treeSig = sig; renderTrees(); }
    fitAll();
  }

  function render() {
    if (rafId) return;
    rafId = requestAnimationFrame(function () {
      rafId = null;
      renderNow();
    });
  }

  /* -------------------------------------------------------------- 저장 */
  var saveTimer = null, saveWarned = false;

  function saveNow() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(doc));
      var t = new Date();
      var stamp = ("0" + t.getHours()).slice(-2) + ":" + ("0" + t.getMinutes()).slice(-2);
      var el = $("#saveState");
      el.textContent = "저장됨 · " + stamp;
      el.classList.remove("warn");
      saveWarned = false;
    } catch (e) {
      var el2 = $("#saveState");
      el2.textContent = "저장 공간 부족";
      el2.classList.add("warn");
      if (!saveWarned) {
        saveWarned = true;
        toast("사진이 많아 자동 저장이 안 됐어요. A3 PDF로 먼저 저장해 두세요.");
      }
    }
  }

  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 700);
  }

  /* -------------------------------------------------------------- 바인딩 */
  function bindInputs(root) {
    $$("[data-in]", root || document).forEach(function (el) {
      if (el.__bound) return;
      el.__bound = true;
      el.addEventListener("input", function () {
        setPath(doc, el.getAttribute("data-in"), el.value);
        render();
        scheduleSave();
      });
    });
  }

  function syncInputsIn(root) {
    $$("[data-in]", root).forEach(function (el) {
      var v = getPath(doc, el.getAttribute("data-in"));
      el.value = v == null ? "" : String(v);
    });
  }

  var pickPath = null;

  function onPanelClick(e) {
    var t = e.target;
    var pick = t.closest("[data-pick]");
    if (pick) {
      pickPath = pick.getAttribute("data-pick");
      var fp = $("#filePicker");
      fp.value = "";
      fp.click();
      return;
    }
    var bw = t.closest("[data-bwtoggle]");
    if (bw) {
      var path = bw.getAttribute("data-bwtoggle");
      var p = resolvePhoto(path);
      if (!p || (!p.src && !p.srcBW)) { toast("먼저 사진을 넣어 주세요."); return; }
      var cur = getPath(doc, path);
      if (!cur || typeof cur !== "object") { setPath(doc, path, { src: cur || "", srcBW: null, bw: true }); }
      else { cur.bw = !cur.bw; }
      var ph2 = resolvePhoto(path);
      syncInputs();
      render();
      scheduleSave();
      if (ph2 && ph2.bw && !ph2.srcBW) {
        ensureBW(ph2).then(function (ok) {
          if (ok) { renderNow(); saveNow(); }
          else toast("이 사진은 흑백 변환을 못 했어요. PDF에는 원본 색으로 들어갑니다.");
        });
      }
      return;
    }
    var clr = t.closest("[data-clear]");
    if (clr) {
      var cpath = clr.getAttribute("data-clear");
      var cur2 = getPath(doc, cpath);
      if (cur2 && typeof cur2 === "object") { cur2.src = ""; cur2.srcBW = null; }
      else setPath(doc, cpath, "");
      syncInputs();
      render();
      scheduleSave();
      return;
    }
    var sec = t.closest(".sec-head");
    if (sec) {
      sec.parentElement.classList.toggle("open");
      return;
    }
    /* 가계도 구조 편집 */
    var addChild = t.closest("[data-add-child]");
    if (addChild) {
      var side = addChild.getAttribute("data-add-child").split(".")[2];
      doc.p2.tree[side].children.push({
        name: "", role: "", birth: "", star: false, photo: "",
        spouse: { name: "", birth: "" }, kids: []
      });
      renderTreeEditor(); render(); scheduleSave();
      return;
    }
    var delChild = t.closest("[data-del-child]");
    if (delChild) {
      var path3 = delChild.getAttribute("data-del-child");
      var arr = getPath(doc, path3.replace(/\.\d+$/, ""));
      var idx = parseInt(path3.split(".").pop(), 10);
      if (arr.length <= 1) { toast("자녀는 최소 한 명은 남겨 주세요."); return; }
      arr.splice(idx, 1);
      renderTreeEditor(); render(); scheduleSave();
      return;
    }
    var addKid = t.closest("[data-add-kid]");
    if (addKid) {
      var pth = addKid.getAttribute("data-add-kid");
      var c = getPath(doc, pth);
      if (!c.kids) c.kids = [];
      c.kids.push({ name: "", role: "조카", birth: "", photo: "" });
      renderTreeEditor(); render(); scheduleSave();
      return;
    }
    var delKid = t.closest("[data-del-kid]");
    if (delKid) {
      var pk = delKid.getAttribute("data-del-kid");
      var parentArr = getPath(doc, pk.replace(/\.kids\.\d+$/, "").concat(".kids"));
      var ki = parseInt(pk.split(".").pop(), 10);
      parentArr.splice(ki, 1);
      renderTreeEditor(); render(); scheduleSave();
      return;
    }
  }

  function onPanelChange(e) {
    var star = e.target.closest("[data-star]");
    if (star) {
      var path = star.getAttribute("data-star");
      var side = path.split(".")[2];
      doc.p2.tree[side].children.forEach(function (c,i) {
        c.star = (path === "p2.tree." + side + ".children." + i) ? star.checked : false;
      });
      render(); scheduleSave();
    }
  }

  /* -------------------------------------------------------------- 미리보기 배율 */
  var zoomed = false;

  function fitStages() {
    $$(".pscale").forEach(function (ps) {
      var stage = ps.parentElement;
      var wrap = stage.parentElement;
      var avail = wrap.clientWidth - 0;
      var maxW = 1180;
      var k = Math.min(maxW, avail) / PAGE_W;
      if (zoomed) k = Math.max(k, 0.52);
      k = Math.max(0.12, k);
      ps.style.transform = "scale(" + k + ")";
      ps.style.width = PAGE_W + "px";
      ps.style.height = PAGE_H + "px";
      stage.style.width = Math.round(PAGE_W * k) + "px";
      stage.style.height = Math.round(PAGE_H * k) + "px";
      stage.style.maxWidth = "none";
    });
  }

  /* -------------------------------------------------------------- 내보내기 */
  function nextFrame(n) {
    n = n || 2;
    return new Promise(function (res) {
      var i = 0;
      (function step() {
        if (i++ >= n) return res();
        requestAnimationFrame(step);
      })();
    });
  }

  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var sample = "사돈일보 상견례 신문 김하늘 이봄";
    var jobs = [
      '400 14px "Noto Serif KR"', '700 20px "Noto Serif KR"',
      '900 40px "Noto Serif KR"', '400 12px "Noto Sans KR"', '700 12px "Noto Sans KR"'
    ].map(function (f) {
      return document.fonts.load(f, sample).catch(function () {});
    });
    return Promise.all(jobs).then(function () { return document.fonts.ready; }).catch(function () {});
  }

  function withPage(id, fn) {
    return Promise.resolve().then(function () {
      document.body.classList.add("exporting");
      var stage = document.getElementById(id);
      stage.style.left = "0px";
      stage.style.top = "0px";
      return nextFrame(2).then(fn).then(function (r) {
        stage.style.left = "";
        stage.style.top = "";
        return r;
      });
    });
  }

  function shot(el, scale) {
    return window.html2canvas(el, {
      scale: scale,
      backgroundColor: "#f2efe6",
      useCORS: true,
      allowTaint: false,
      logging: false,
      width: PAGE_W,
      height: PAGE_H,
      scrollX: 0,
      scrollY: 0,
      windowWidth: Math.max(document.documentElement.clientWidth, PAGE_W),
      windowHeight: Math.max(document.documentElement.clientHeight, PAGE_H)
    });
  }

  function download(blob, filename) {
    if (typeof window.__sgyDownload === "function") {
      window.__sgyDownload(blob, filename);
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      a.remove();
    }, 5000);
  }

  function canvasToBlob(canvas, type, q) {
    return new Promise(function (res) {
      if (canvas.toBlob) canvas.toBlob(function (b) { res(b); }, type, q);
      else res(null);
    });
  }

  function busy(on, msg) {
    var el = $("#busy");
    if (msg) $("#busyMsg").textContent = msg;
    el.hidden = !on;
  }

  var EXPORT_SCALE = 2.5;

  function exportPDF() {
    var jsPDF = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!jsPDF) return Promise.reject(new Error("jsPDF를 불러오지 못했습니다."));
    busy(true, "A3 인쇄용 PDF를 만들고 있어요");
    return ensureFonts()
      .then(function () { return nextFrame(2); })
      .then(function () {
        var pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [420, 297], compress: true });
        return withPage("stage1", function () {
          return shot($("#page1"), EXPORT_SCALE).then(function (cv) {
            var data = cv.toDataURL("image/jpeg", 0.94);
            pdf.addImage(data, "JPEG", 0, 0, 420, 297, undefined, "FAST");
            cv.width = cv.height = 0;
            return nextFrame(1);
          });
        }).then(function () {
          return withPage("stage2", function () {
            return shot($("#page2"), EXPORT_SCALE).then(function (cv) {
              pdf.addPage([420, 297], "landscape");
              var data = cv.toDataURL("image/jpeg", 0.94);
              pdf.addImage(data, "JPEG", 0, 0, 420, 297, undefined, "FAST");
              cv.width = cv.height = 0;
            });
          });
        }).then(function () {
          var blob = pdf.output("blob");
          download(blob, "사돈일보_A3_인쇄용.pdf");
          return { blob: blob, filename: "사돈일보_A3_인쇄용.pdf", pages: 2 };
        });
      })
      .finally(function () {
        document.body.classList.remove("exporting");
        busy(false);
      });
  }

  function exportPNG(which) {
    var id = which === 2 ? "stage2" : "stage1";
    var page = which === 2 ? "#page2" : "#page1";
    var name = which === 2 ? "사돈일보_2면.png" : "사돈일보_1면.png";
    busy(true, which + "면 이미지를 만들고 있어요");
    return ensureFonts()
      .then(function () { return nextFrame(2); })
      .then(function () {
        return withPage(id, function () {
          return shot($(page), 2.5).then(function (cv) {
            return canvasToBlob(cv, "image/png").then(function (blob) {
              cv.width = cv.height = 0;
              download(blob, name);
              return { blob: blob, filename: name, page: which };
            });
          });
        });
      })
      .finally(function () {
        document.body.classList.remove("exporting");
        busy(false);
      });
  }

  /* -------------------------------------------------------------- 화면 전환 */
  function setView(v) {
    document.body.dataset.view = v;
    $$("#tabs button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-tab") === v);
    });
    fitStages();
    var desktop = window.innerWidth >= 1080;
    if (v === "edit") {
      if (desktop) $("#panel").scrollTo({ top: 0, behavior: "smooth" });
      else window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    var target = document.getElementById(v === "p2" ? "stage2" : "stage1");
    if (desktop) {
      var wrap = $("#stagewrap");
      wrap.scrollTo({ top: target.offsetTop - 60, behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  /* -------------------------------------------------------------- 초기화 */
  function boot() {
    syncInputs();
    renderTreeEditor();
    renderNow();
    fitStages();

    $$("[data-in]").forEach(function () {});
    bindInputs(document);

    $("#panel").addEventListener("click", onPanelClick);
    $("#panel").addEventListener("change", onPanelChange);

    $("#filePicker").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f || !pickPath) return;
      var path = pickPath;
      if (!/^image\//.test(f.type)) { toast("이미지 파일만 넣을 수 있어요."); return; }
      processImage(f).then(function (r) {
        setPhotoAt(path, r.src, r.srcBW);
        syncInputs();
        renderNow();
        saveNow();
        toast("사진을 넣었어요");
      }).catch(function () {
        toast("사진을 읽지 못했어요. 다른 파일로 해보세요.");
      });
    });

    $("#tabs").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-tab]");
      if (b) setView(b.getAttribute("data-tab"));
    });
    $("#fabEdit").addEventListener("click", function () { setView("edit"); });

    var zoomBtn = $("#btnZoom");
    if (zoomBtn) {
      zoomBtn.addEventListener("click", function () {
        zoomed = !zoomed;
        zoomBtn.classList.toggle("on", zoomed);
        zoomBtn.textContent = zoomed ? "전체 보기" : "확대";
        fitStages();
        window.scrollTo({ top: 0, behavior: "auto" });
      });
    }

    $("#btnPdf").addEventListener("click", function () {
      exportPDF().catch(function (err) {
        console.error(err);
        toast("PDF 저장에 실패했어요: " + (err && err.message ? err.message : "알 수 없는 오류"));
      });
    });
    $("#btnPng1").addEventListener("click", function () {
      exportPNG(1).catch(function (err) {
        console.error(err);
        toast("이미지 저장에 실패했어요: " + (err && err.message ? err.message : "알 수 없는 오류"));
      });
    });
    $("#btnPng2").addEventListener("click", function () {
      exportPNG(2).catch(function (err) {
        console.error(err);
        toast("이미지 저장에 실패했어요: " + (err && err.message ? err.message : "알 수 없는 오류"));
      });
    });

    ["#btnReset", "#btnReset2"].forEach(function (sel) {
      var b = $(sel);
      if (!b) return;
      b.addEventListener("click", resetAll);
    });

    function resetAll() {
      if (!window.confirm("모든 내용을 지우고 예시로 돌아갈까요? 되돌릴 수 없어요.")) return;
      doc = clone(window.SGY_DEFAULT);
      treeSig = "";
      try { localStorage.removeItem(LS_KEY); } catch (e) {}
      syncInputs();
      renderTreeEditor();
      renderNow();
      toast("예시 상태로 초기화했어요");
    }

    var rzTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(fitStages, 120);
    });

    window.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveNow();
        toast("임시 저장했어요");
      }
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { renderNow(); fitStages(); });
    }
    setTimeout(function () { renderNow(); fitStages(); }, 900);
    setTimeout(function () { renderNow(); fitStages(); }, 2500);

    var el = $("#saveState");
    el.textContent = saved ? "불러옴" : "자동 저장";
    if (saved) toast("이 브라우저에 저장된 내용을 불러왔어요");
  }

  /* 테스트/디버그용 공개 API */
  window.SGY = {
    get doc() { return doc; },
    setDoc: function (o) { doc = o; treeSig = ""; syncInputs(); renderTreeEditor(); renderNow(); },
    render: renderNow,
    exportPDF: exportPDF,
    exportPNG: exportPNG,
    fitStages: fitStages,
    saveNow: saveNow,
    setView: setView,
    PAGE: { w: PAGE_W, h: PAGE_H },
    version: "1.0.0"
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
