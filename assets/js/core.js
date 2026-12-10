/* =========================================================================
 * core.js — 基础能力：工具函数、存储、提示条、主题（配色 / 壁纸 / 明暗）、时钟
 * ========================================================================= */
(function () {
  "use strict";

  var OS = (window.GLASS_OS = window.GLASS_OS || {});
  var cfg = (window.GLASS_OS_CONFIG = window.GLASS_OS_CONFIG || {});
  OS.config = cfg;

  var reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  OS.reduced = reducedQuery.matches;
  reducedQuery.addEventListener("change", function (e) {
    OS.reduced = e.matches;
  });
  /** 动画时长：尊重系统「减少动态效果」 */
  OS.dur = function (ms) { return OS.reduced ? 0 : ms; };

  /* ---------------------------- 工具 ---------------------------- */
  OS.$ = function (sel, root) { return (root || document).querySelector(sel); };
  OS.$$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  OS.el = function (tag, cls, html) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  };
  OS.icon = function (name, cls) {
    return '<svg class="ico' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="#i-' +
      name + '"></use></svg>';
  };
  OS.esc = function (value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  /** 把字符串里的 {{key}} 替换成 meta 里的值 */
  OS.t = function (value) {
    if (typeof value !== "string") return value;
    return value.replace(/\{\{\s*(\w+)\s*\}\}/g, function (all, key) {
      return cfg.meta && cfg.meta[key] != null ? String(cfg.meta[key]) : all;
    });
  };

  /* ---------------------------- 存储 ---------------------------- */
  var PREFIX = (cfg.meta && cfg.meta.storagePrefix) || "glassos:";
  OS.store = {
    get: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem(PREFIX + key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (err) { return fallback; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(PREFIX + key, JSON.stringify(value)); }
      catch (err) { /* 隐私模式 / 配额用尽时静默降级 */ }
    },
    remove: function (key) {
      try { window.localStorage.removeItem(PREFIX + key); } catch (err) {}
    }
  };

  /* ---------------------------- 提示条 ---------------------------- */
  var toastLayer = null;
  OS.toast = function (text, iconName) {
    toastLayer = toastLayer || document.getElementById("toasts");
    if (!toastLayer || !text) return;
    var node = OS.el("div", "toast", OS.icon(iconName || "spark") + "<span>" + OS.esc(text) + "</span>");
    toastLayer.appendChild(node);
    var life = OS.reduced ? 2400 : 2600;
    window.setTimeout(function () {
      node.classList.add("is-out");
      window.setTimeout(function () { node.remove(); }, OS.reduced ? 0 : 260);
    }, life);
    // 最多同时存在 3 条
    while (toastLayer.children.length > 3) toastLayer.firstElementChild.remove();
  };

  /* ---------------------------- 颜色工具 ---------------------------- */
  function hexToRgba(hex, alpha) {
    var h = String(hex || "").replace("#", "").trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6) return "rgba(79,124,255," + alpha + ")";
    var n = parseInt(h, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")";
  }

  /* ---------------------------- 主题 ---------------------------- */
  var docsEl = document.documentElement;
  var walls = {
    a: document.getElementById("wallA"),
    b: document.getElementById("wallB")
  };
  var activeWall = null;

  function buildWallpaper(def) {
    var layers = (def && def.layers ? def.layers.slice() : []);
    if (def && def.image) layers.unshift('url("' + def.image + '") center / cover no-repeat');
    return layers.length ? layers.join(", ") : "#dfe7f5";
  }

  function paintWallpaper(key, instant) {
    var def = (cfg.wallpapers && (cfg.wallpapers[key] || cfg.wallpapers[cfg.defaults.wallpaper]));
    if (!def || !walls.a || !walls.b) return;
    var bg = buildWallpaper(def);

    // 桌面图标在这种壁纸上该用深色还是浅色文字
    docsEl.dataset.ink = def.ink === "dark" ? "dark" : "light";

    if (!activeWall) {
      activeWall = walls.a;
      activeWall.style.background = bg;
      activeWall.classList.add("is-on");
      return;
    }

    var target = activeWall === walls.a ? walls.b : walls.a;
    var prev = activeWall;
    target.style.background = bg;
    target.style.zIndex = "2";
    prev.style.zIndex = "1";

    if (instant || OS.reduced) {
      target.classList.add("is-on");
      prev.classList.remove("is-on");
    } else {
      // 先让新壁纸处于透明状态，下一帧再淡入，保证有过渡
      window.requestAnimationFrame(function () {
        target.classList.add("is-on");
        prev.classList.remove("is-on");
      });
    }
    activeWall = target;
  }

  var theme = (OS.theme = {
    state: {
      mode: (cfg.defaults && cfg.defaults.mode) || "light",
      palette: (cfg.defaults && cfg.defaults.palette) || "azure",
      wallpaper: (cfg.defaults && cfg.defaults.wallpaper) || "bloom"
    },

    /** 合并并应用外观；opts.instant 用于首屏，避免闪一下 */
    apply: function (patch, opts) {
      var self = this;
      if (patch) Object.assign(self.state, patch);
      var s = self.state;

      docsEl.dataset.mode = s.mode;
      docsEl.dataset.palette = s.palette;
      docsEl.dataset.wallpaper = s.wallpaper;

      var p = (cfg.palettes && (cfg.palettes[s.palette] || cfg.palettes[cfg.defaults.palette]));
      if (p) {
        docsEl.style.setProperty("--accent", p.accent);
        docsEl.style.setProperty("--accent-2", p.accent2);
        docsEl.style.setProperty("--accent-soft", hexToRgba(p.accent, s.mode === "dark" ? 0.24 : 0.14));
        docsEl.style.setProperty("--accent-softer", hexToRgba(p.accent, s.mode === "dark" ? 0.13 : 0.08));
        docsEl.style.setProperty("--accent-ring", hexToRgba(p.accent, 0.34));
      }

      paintWallpaper(s.wallpaper, opts && opts.instant);
      OS.store.set("appearance", { mode: s.mode, palette: s.palette, wallpaper: s.wallpaper });
      document.dispatchEvent(new CustomEvent("os:theme", { detail: Object.assign({}, s) }));
    },

    /** 恢复 config 里的默认外观 */
    reset: function () {
      this.state = {
        mode: cfg.defaults.mode,
        palette: cfg.defaults.palette,
        wallpaper: cfg.defaults.wallpaper
      };
      this.apply(null, {});
    },

    toggleMode: function () {
      this.apply({ mode: this.state.mode === "dark" ? "light" : "dark" });
    }
  });

  // 读取用户上次的选择，没有就用默认值
  var saved = OS.store.get("appearance", null);
  if (saved && typeof saved === "object") {
    if (cfg.palettes && cfg.palettes[saved.palette]) theme.state.palette = saved.palette;
    if (cfg.wallpapers && cfg.wallpapers[saved.wallpaper]) theme.state.wallpaper = saved.wallpaper;
    if (saved.mode === "dark" || saved.mode === "light") theme.state.mode = saved.mode;
  }
  theme.apply(null, { instant: true });

  /* ---------------------------- 时钟 ---------------------------- */
  function initClock() {
    var timeEl = document.getElementById("clockTime");
    var dateEl = document.getElementById("clockDate");
    if (!timeEl || !dateEl) return;

    var tz = (cfg.meta && cfg.meta.timeZone) || "";
    var locale = (cfg.meta && cfg.meta.locale) || "zh-CN";
    var timeFmt, dayFmt, weekFmt;
    try {
      timeFmt = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz });
      dayFmt = new Intl.DateTimeFormat(locale, { month: "2-digit", day: "2-digit", timeZone: tz });
      weekFmt = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: tz });
    } catch (err) {
      timeFmt = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hour12: false });
      dayFmt = new Intl.DateTimeFormat(locale, { month: "2-digit", day: "2-digit" });
      weekFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
    }

    function tick() {
      var now = new Date();
      timeEl.textContent = timeFmt.format(now);
      dateEl.textContent = dayFmt.format(now) + " " + weekFmt.format(now);
    }
    tick();
    window.setInterval(tick, 10000);
  }

  /* ---------------------------- 指针柔光 ---------------------------- */
  function initPointerLight() {
    var glow = document.getElementById("bgGlow");
    if (!glow) return;

    var pending = false;
    var lastX = 0, lastY = 0;

    function flush() {
      pending = false;
      glow.style.setProperty("--gx", lastX + "px");
      glow.style.setProperty("--gy", lastY + "px");
    }

    document.addEventListener("pointermove", function (e) {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!pending) { pending = true; window.requestAnimationFrame(flush); }

      // 玻璃面板上的高光跟随
      var glass = e.target && e.target.closest ? e.target.closest(".glass") : null;
      if (!glass) return;
      var rect = glass.getBoundingClientRect();
      glass.style.setProperty("--mx", (e.clientX - rect.left) + "px");
      glass.style.setProperty("--my", (e.clientY - rect.top) + "px");
    }, { passive: true });
  }

  /* ---------------------------- 启动 ---------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initClock();
    initPointerLight();

    var title = (cfg.meta && cfg.meta.documentTitle) || (cfg.meta && cfg.meta.name);
    if (title) document.title = OS.t(title);

    var bootName = document.getElementById("bootName");
    var bootSub = document.getElementById("bootSub");
    if (bootName && cfg.meta && cfg.meta.boot) bootName.textContent = cfg.meta.boot.title || "";
    if (bootSub && cfg.meta && cfg.meta.boot) bootSub.textContent = cfg.meta.boot.subtitle || "";

    var startName = document.getElementById("startName");
    var startTagline = document.getElementById("startTagline");
    if (startName && cfg.meta) startName.textContent = cfg.meta.name || "";
    if (startTagline && cfg.meta) startTagline.textContent = OS.t(cfg.meta.tagline || "");
  });
})();
