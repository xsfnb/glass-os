/* =========================================================================
 * shell.js — 桌面外壳：桌面图标、Dock、开始菜单、开机 / 关机、快捷键
 * ========================================================================= */
(function () {
  "use strict";

  var OS = window.GLASS_OS;
  var cfg = OS.config;
  var wm = OS.wm;

  var els = {};
  var startOpen = false;

  /* ---------------------------- 小工具 ---------------------------- */
  function appMeta(id) {
    var app = OS.apps.get(id);
    if (!app) return null;
    var conf = (cfg.apps && cfg.apps[id]) || {};
    return {
      id: id,
      title: OS.t(conf.title || app.title || id),
      icon: conf.icon || app.icon || "grid",
      tint: conf.tint || app.tint || "var(--accent)"
    };
  }

  function uniqueIds(list) {
    var seen = {};
    return (list || []).filter(function (id) {
      if (!id || seen[id] || !OS.apps.get(id)) return false;
      seen[id] = true;
      return true;
    });
  }

  /* ---------------------------- 桌面图标 ---------------------------- */
  function buildDesktop() {
    var host = els.desktopIcons;
    if (!host) return;
    var icons = (cfg.desktop && cfg.desktop.icons) || [];
    host.innerHTML = icons.map(function (item) {
      var meta = appMeta(item.app);
      if (!meta) return "";
      return '<button class="desk-icon" type="button" data-app="' + meta.id + '" title="打开' + OS.esc(meta.title) + '">' +
          '<span class="desk-icon__glyph" style="--tint:' + OS.esc(meta.tint) + '">' + OS.icon(meta.icon) + "</span>" +
          '<span class="desk-icon__label">' + OS.esc(OS.t(item.label || meta.title)) + "</span>" +
        "</button>";
    }).join("");
  }

  /* ---------------------------- Dock ---------------------------- */
  function buildDock() {
    var ids = uniqueIds((cfg.dock && cfg.dock.order) || []);
    els.dockApps.innerHTML = ids.map(function (id) {
      var meta = appMeta(id);
      return '<button class="dock__app" type="button" data-app="' + id + '" title="' + OS.esc(meta.title) +
          '" aria-label="' + OS.esc(meta.title) + '">' + OS.icon(meta.icon) + "</button>";
    }).join("");
  }

  function syncDock() {
    OS.$$(".dock__app", els.dockApps).forEach(function (btn) {
      var id = btn.dataset.app;
      // 运行中 = 窗口存在（含最小化）；高亮 = 当前聚焦且未最小化
      btn.classList.toggle("is-running", wm.has(id));
      btn.classList.toggle("is-active", wm.activeId() === id && wm.isOpen(id));
    });
  }

  function bounceDock(id) {
    var btn = els.dockApps && els.dockApps.querySelector('.dock__app[data-app="' + id + '"]');
    if (!btn || OS.reduced) return;
    btn.classList.remove("is-bouncing");
    void btn.offsetWidth;
    btn.classList.add("is-bouncing");
    window.setTimeout(function () { btn.classList.remove("is-bouncing"); }, 700);
  }

  /* ---------------------------- 开始菜单 ---------------------------- */
  function buildStart() {
    var ids = uniqueIds(Object.keys(cfg.apps || {}));
    els.startGrid.innerHTML = ids.map(function (id) {
      var meta = appMeta(id);
      return '<button class="start-app" type="button" data-app="' + id + '">' +
          '<span class="start-app__glyph" style="--tint:' + OS.esc(meta.tint) + '">' + OS.icon(meta.icon) + "</span>" +
          "<span>" + OS.esc(meta.title) + "</span>" +
        "</button>";
    }).join("");
    filterStart("");
  }

  function filterStart(query) {
    var q = (query || "").trim().toLowerCase();
    var tiles = OS.$$(".start-app", els.startGrid);
    var visible = 0;

    tiles.forEach(function (tile) {
      var meta = appMeta(tile.dataset.app);
      var haystack = (meta.title + " " + meta.id).toLowerCase();
      var show = !q || haystack.indexOf(q) > -1;
      tile.hidden = !show;
      if (show) visible++;
    });

    var empty = els.startGrid.querySelector(".start__empty");
    if (!visible) {
      if (!empty) {
        empty = OS.el("p", "start__empty", "没有匹配的应用");
        els.startGrid.appendChild(empty);
      }
    } else if (empty) {
      empty.remove();
    }
  }

  function setStart(open, focusSearch) {
    startOpen = open;
    els.start.hidden = !open;
    els.startBtn.setAttribute("aria-expanded", String(open));
    els.startBtn.classList.toggle("is-active", open);
    if (open) {
      els.startSearch.value = "";
      filterStart("");
      if (focusSearch) window.setTimeout(function () { els.startSearch.focus(); }, 40);
    }
  }

  /* ---------------------------- 开机 / 关机 ---------------------------- */
  function boot() {
    var bootEl = els.boot;
    var delay = OS.reduced ? 0 : 640;

    window.setTimeout(function () {
      if (bootEl) {
        bootEl.classList.add("is-done");
        window.setTimeout(function () { bootEl.remove(); }, OS.reduced ? 0 : 560);
      }

      var openApp = cfg.meta && cfg.meta.boot && cfg.meta.boot.openApp;
      var allowMobile = cfg.meta && cfg.meta.boot && cfg.meta.boot.openOnMobile;
      var isMobile = window.innerWidth <= 720;
      if (openApp && OS.apps.get(openApp) && (!isMobile || allowMobile)) {
        wm.open(openApp);
      }
    }, delay);
  }

  function shutdown() {
    els.screenoff.hidden = false;
  }

  function restart() {
    window.location.reload();
  }

  /* ---------------------------- 事件绑定 ---------------------------- */
  function bind() {
    // 桌面图标
    els.desktopIcons.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-app]");
      if (btn) wm.open(btn.dataset.app);
    });

    // Dock
    els.dockApps.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-app]");
      if (!btn) return;
      var id = btn.dataset.app;
      if (wm.isOpen(id) && wm.activeId() === id) wm.minimize(id);
      else if (wm.isOpen(id)) wm.focus(id);
      else wm.open(id);
    });

    // 开始菜单按钮
    els.startBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setStart(!startOpen, true);
    });

    // 开始菜单内的应用 / 搜索 / 底部按钮
    els.startGrid.addEventListener("click", function (e) {
      var tile = e.target.closest("[data-app]");
      if (!tile) return;
      setStart(false);
      wm.open(tile.dataset.app);
    });

    els.startSearch.addEventListener("input", function () {
      filterStart(els.startSearch.value);
    });

    els.startSearch.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var first = els.startGrid.querySelector(".start-app:not([hidden])");
        if (first) {
          setStart(false);
          wm.open(first.dataset.app);
        }
      }
    });

    els.startPersonalize.addEventListener("click", function () {
      setStart(false);
      wm.open("personalize");
    });

    els.startPower.addEventListener("click", function () {
      setStart(false);
      shutdown();
    });

    els.screenoff.addEventListener("click", restart);

    // 点空白处收起开始菜单
    document.addEventListener("click", function (e) {
      if (!startOpen) return;
      if (els.start.contains(e.target) || els.startBtn.contains(e.target)) return;
      setStart(false);
    });

    // 键盘
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (startOpen) { setStart(false); els.startBtn.focus(); return; }
        if (!els.screenoff.hidden) { els.screenoff.hidden = true; return; }
        var top = wm.topId();
        if (top) { wm.close(top); return; }
      }

      var typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement && document.activeElement.tagName);
      if (typing) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setStart(true, true);
        return;
      }
      if (e.key === "/" && !startOpen) {
        e.preventDefault();
        setStart(true, true);
      }
    });

    // 窗口状态变化 → 同步 Dock
    document.addEventListener("os:changed", syncDock);
    document.addEventListener("os:opened", function (e) { bounceDock(e.detail.id); });

    // 主题变化 → 提示（可选，改配色时给点反馈）
    document.addEventListener("os:theme", function () {
      /* 个性化面板自己会同步状态，这里只留给外部扩展 */
    });
  }

  /* ---------------------------- 启动 ---------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    els.desktopIcons = document.getElementById("desktopIcons");
    els.dockApps = document.getElementById("dockApps");
    els.startBtn = document.getElementById("startBtn");
    els.start = document.getElementById("start");
    els.startGrid = document.getElementById("startGrid");
    els.startSearch = document.getElementById("startSearch");
    els.startPersonalize = document.getElementById("startPersonalize");
    els.startPower = document.getElementById("startPower");
    els.screenoff = document.getElementById("screenoff");
    els.boot = document.getElementById("boot");

    buildDesktop();
    buildDock();
    buildStart();
    bind();
    boot();
    syncDock();
  });
})();
