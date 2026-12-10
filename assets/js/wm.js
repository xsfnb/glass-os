/* =========================================================================
 * wm.js — 窗口管理器
 *   · 打开 / 聚焦 / 拖拽 / 最小化（动画飞向 Dock）/ 最大化（FLIP）/ 关闭
 *   · 窗口 DOM 由 App 注册表 + config 动态生成，不在 HTML 里写死
 * ========================================================================= */
(function () {
  "use strict";

  var OS = window.GLASS_OS;
  var cfg = OS.config;

  /* ---------------------------- App 注册表 ---------------------------- */
  var registry = new Map();
  OS.apps = {
    register: function (def) { registry.set(def.id, def); return def; },
    get: function (id) { return registry.get(id) || null; },
    all: function () { return Array.from(registry.values()); }
  };

  /* ---------------------------- 内部状态 ---------------------------- */
  var wins = new Map();      // id -> { id, el, app, maxed, prev, placed }
  var zTop = 100;
  var cascade = 0;
  var activeId = null;
  var layer = null;

  function layerEl() {
    layer = layer || document.getElementById("winLayer");
    return layer;
  }
  function dockButton(id) {
    return document.querySelector('.dock__app[data-app="' + id + '"]');
  }
  function emit(type, id) {
    document.dispatchEvent(new CustomEvent("os:changed", { detail: { type: type, id: id } }));
    if (type === "open") {
      document.dispatchEvent(new CustomEvent("os:opened", { detail: { id: id } }));
    }
  }

  /* ---------------------------- 构建窗口 ---------------------------- */
  function buildWindow(app) {
    var el = document.createElement("section");
    el.className = "win glass";
    el.dataset.app = app.id;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", OS.t(app.title || ""));
    el.hidden = true;

    var width = Math.min(app.width || 600, Math.max(320, window.innerWidth - 32));
    el.style.width = width + "px";

    el.innerHTML =
      '<header class="win__bar" data-drag>' +
        '<span class="win__title">' +
          '<span class="win__badge" style="--badge:' + (app.tint || "var(--accent)") + '">' +
            OS.icon(app.icon || "grid") +
          "</span>" +
          '<span class="win__name">' + OS.esc(OS.t(app.title || "")) + "</span>" +
        "</span>" +
        '<div class="win__ctrls">' +
          '<button class="win__btn" type="button" data-act="min" aria-label="最小化" title="最小化">' +
            OS.icon("min") + "</button>" +
          '<button class="win__btn" type="button" data-act="max" aria-label="最大化" title="最大化">' +
            OS.icon("max") + "</button>" +
          '<button class="win__btn win__btn--close" type="button" data-act="close" aria-label="关闭" title="关闭">' +
            OS.icon("close") + "</button>" +
        "</div>" +
      "</header>" +
      '<div class="win__body"></div>';

    var body = el.querySelector(".win__body");
    var html = app.render ? app.render(app) : "";
    if (html) body.innerHTML = html;
    body.classList.add("app-shown");     // 内容依次上浮进场
    if (app.mount) app.mount(el, body, app);

    // 标题栏：拖拽 / 双击最大化 / 点击聚焦
    var bar = el.querySelector("[data-drag]");
    bar.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest(".win__btn")) return;
      startDrag(e, el);
    });
    bar.addEventListener("dblclick", function (e) {
      if (e.target.closest(".win__btn")) return;
      toggleMax(app.id);
    });

    // 窗口按钮
    el.querySelector(".win__ctrls").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-act]");
      if (!btn) return;
      var act = btn.dataset.act;
      if (act === "min") minimize(app.id);
      else if (act === "max") toggleMax(app.id);
      else if (act === "close") close(app.id);
    });

    // 点击窗口任意位置都聚焦
    el.addEventListener("pointerdown", function () {
      if (activeId !== app.id) focus(app.id);
    }, true);

    return el;
  }

  /* ---------------------------- 摆放与层级 ---------------------------- */
  /** Dock 上沿的 y 坐标：窗口摆放、最大化都要以它为下界 */
  function dockTop() {
    var dock = document.getElementById("dock");
    return dock ? dock.getBoundingClientRect().top : window.innerHeight - 92;
  }

  function place(el) {
    var index = cascade++ % 6;
    var w = el.offsetWidth || 560;
    var h = el.offsetHeight || 420;
    var left = 92 + index * 30;
    var top = 80 + index * 26;
    left = Math.min(left, Math.max(12, window.innerWidth - w - 24));
    top = Math.min(top, Math.max(12, dockTop() - h - 14));
    el.style.left = left + "px";
    el.style.top = top + "px";
  }

  function focus(id) {
    var rec = wins.get(id);
    if (!rec || rec.el.hidden) return;
    wins.forEach(function (item) {
      item.el.classList.toggle("is-active", item.id === id);
    });
    rec.el.style.zIndex = String(++zTop);
    activeId = id;
    emit("focus", id);
  }

  /* ---------------------------- 动效 ---------------------------- */
  function animateIn(el) {
    if (OS.reduced || !el.animate) return;
    el.animate([
      { opacity: 0, transform: "translateY(18px) scale(.94)" },
      { opacity: 1, transform: "translateY(0) scale(1)" }
    ], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" });
  }

  function flip(el, before, after) {
    if (OS.reduced || !el.animate || !before || !after) return;
    if (!before.width || !after.width) return;
    var dx = before.left - after.left;
    var dy = before.top - after.top;
    var sx = before.width / after.width;
    var sy = before.height / after.height;
    if (!isFinite(sx) || !isFinite(sy)) return;
    el.animate([
      { transformOrigin: "top left", transform: "translate(" + dx + "px," + dy + "px) scale(" + sx + "," + sy + ")" },
      { transformOrigin: "top left", transform: "none" }
    ], { duration: 400, easing: "cubic-bezier(.22,1,.36,1)" });
  }

  function maxBounds(el) {
    var dock = document.getElementById("dock");
    var dockTop = dock ? dock.getBoundingClientRect().top : window.innerHeight - 92;
    var inset = 12;
    el.style.left = inset + "px";
    el.style.top = inset + "px";
    el.style.width = (window.innerWidth - inset * 2) + "px";
    el.style.height = Math.max(240, dockTop - inset - 12) + "px";
  }

  /* ---------------------------- 拖拽 ---------------------------- */
  var drag = null;

  function startDrag(e, el) {
    if (el.classList.contains("is-max")) return;
    var rec = null;
    wins.forEach(function (item) { if (item.el === el) rec = item; });
    if (!rec) return;

    drag = {
      el: el,
      pointerId: e.pointerId,
      offsetX: e.clientX - el.offsetLeft,
      offsetY: e.clientY - el.offsetTop
    };
    el.classList.add("is-dragging");
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    focus(rec.id);
    e.preventDefault();
  }

  function onDragMove(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    var el = drag.el;
    var maxLeft = window.innerWidth - el.offsetWidth - 8;
    var maxTop = dockTop() - el.offsetHeight - 10;
    var left = Math.min(Math.max(8, e.clientX - drag.offsetX), Math.max(8, maxLeft));
    var top = Math.min(Math.max(8, e.clientY - drag.offsetY), Math.max(8, maxTop));
    el.style.left = left + "px";
    el.style.top = top + "px";
  }

  function onDragEnd(e) {
    if (!drag) return;
    if (e && e.pointerId != null && e.pointerId !== drag.pointerId) return;
    drag.el.classList.remove("is-dragging");
    drag = null;
  }

  document.addEventListener("pointermove", onDragMove, { passive: true });
  document.addEventListener("pointerup", onDragEnd);
  document.addEventListener("pointercancel", onDragEnd);

  /* ---------------------------- 公开 API ---------------------------- */
  function open(id) {
    var app = OS.apps.get(id);
    if (!app) {
      console.warn("[GlassOS] 未注册的 App：" + id);
      return null;
    }
    var rec = wins.get(id);

    if (!rec) {
      var el = buildWindow(app);
      layerEl().appendChild(el);
      rec = { id: id, el: el, app: app, maxed: false, prev: null, placed: false };
      wins.set(id, rec);
    }

    var wasHidden = rec.el.hidden;
    if (wasHidden) {
      rec.el.hidden = false;
      if (!rec.placed) {
        place(rec.el);
        rec.placed = true;
      }
      animateIn(rec.el);
    }
    focus(id);
    if (wasHidden) emit("open", id);
    return rec;
  }

  function close(id) {
    var rec = wins.get(id);
    if (!rec) return;
    var el = rec.el;

    var finish = function () {
      el.remove();
      wins.delete(id);
      if (activeId === id) activeId = null;
      emit("close", id);
    };

    if (!OS.reduced && el.animate) {
      var anim = el.animate([
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0, transform: "scale(.95) translateY(8px)" }
      ], { duration: 200, easing: "cubic-bezier(.4,0,.2,1)" });
      if (anim.finished) anim.finished.then(finish).catch(finish);
      else finish();
    } else {
      finish();
    }
  }

  function minimize(id) {
    var rec = wins.get(id);
    if (!rec || rec.el.hidden) return;
    var el = rec.el;
    var from = el.getBoundingClientRect();
    var btn = dockButton(id);
    var to = btn ? btn.getBoundingClientRect()
                 : { left: window.innerWidth / 2, top: window.innerHeight, width: 8, height: 8 };

    var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    var dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    var sx = Math.max(0.06, Math.min(1, to.width / Math.max(1, from.width)));
    var sy = Math.max(0.04, Math.min(1, to.height / Math.max(1, from.height)));

    var finish = function () {
      el.hidden = true;
      el.style.transform = "";
      el.style.opacity = "";
      el.classList.remove("is-active");
      if (activeId === id) activeId = null;
      emit("minimize", id);
    };

    if (OS.reduced || !el.animate) { finish(); return; }

    var anim = el.animate([
      { opacity: 1, transform: "translate(0,0) scale(1)" },
      { opacity: 0, transform: "translate(" + dx + "px," + dy + "px) scale(" + sx + "," + sy + ")" }
    ], { duration: 360, easing: "cubic-bezier(.4,0,.2,1)" });

    if (anim.finished) anim.finished.then(finish).catch(finish);
    else finish();
  }

  function toggleMax(id) {
    var rec = wins.get(id);
    if (!rec) return;
    var el = rec.el;
    if (el.hidden) return;

    var before = el.getBoundingClientRect();

    if (!rec.maxed) {
      rec.prev = {
        left: el.style.left, top: el.style.top,
        width: el.style.width, height: el.style.height
      };
      el.classList.add("is-max");
      maxBounds(el);
      rec.maxed = true;
    } else {
      el.classList.remove("is-max");
      el.style.left = rec.prev.left || "";
      el.style.top = rec.prev.top || "";
      el.style.width = rec.prev.width || "";
      el.style.height = rec.prev.height || "";
      rec.maxed = false;
      rec.placed = true;
    }

    var after = el.getBoundingClientRect();
    flip(el, before, after);
    focus(id);
    emit("maximize", id);
  }

  function minimizeAll() {
    wins.forEach(function (rec) {
      if (!rec.el.hidden) rec.el.hidden = true;
    });
    activeId = null;
    emit("hide-all", null);
  }

  function restoreAll() {
    wins.forEach(function (rec) { rec.el.hidden = false; });
    emit("show-all", null);
  }

  /** 屏幕上最靠前的窗口 id */
  function topId() {
    var best = null;
    var bestZ = -1;
    wins.forEach(function (rec) {
      if (rec.el.hidden) return;
      var z = parseInt(rec.el.style.zIndex || "0", 10);
      if (z >= bestZ) { bestZ = z; best = rec.id; }
    });
    return best;
  }

  OS.wm = {
    open: open,
    close: close,
    minimize: minimize,
    minimizeAll: minimizeAll,
    restoreAll: restoreAll,
    toggleMax: toggleMax,
    focus: focus,
    isOpen: function (id) { var rec = wins.get(id); return !!(rec && !rec.el.hidden); },
    has: function (id) { return wins.has(id); },
    topId: topId,
    activeId: function () { return activeId; },
    each: function (fn) { wins.forEach(fn); }
  };

  /* ---------------------------- 视口变化 ---------------------------- */
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      wins.forEach(function (rec) {
        var el = rec.el;
        if (el.hidden) return;
        if (rec.maxed) { maxBounds(el); return; }
        el.style.width = Math.min(parseFloat(el.style.width) || 600, Math.max(320, window.innerWidth - 24)) + "px";
        var maxLeft = window.innerWidth - el.offsetWidth - 8;
        var maxTop = dockTop() - el.offsetHeight - 10;
        el.style.left = Math.min(parseFloat(el.style.left) || 0, Math.max(8, maxLeft)) + "px";
        el.style.top = Math.min(parseFloat(el.style.top) || 0, Math.max(8, maxTop)) + "px";
      });
    }, 160);
  });
})();
