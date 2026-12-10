/* =========================================================================
 * apps.js — 六个示例 App（设备 / 消息 / 浏览器 / 备忘录 / 个性化 / 关于）
 *   render(app) 返回 HTML；mount(el, body, app) 负责交互。
 *   文案全部来自 config.js，这里只做结构与行为。
 * ========================================================================= */
(function () {
  "use strict";

  var OS = window.GLASS_OS;
  var cfg = OS.config;

  function esc(v) { return OS.esc(v); }
  function t(v) { return esc(OS.t(v)); }
  function str(v, fallback) { return v == null || v === "" ? (fallback || "") : v; }

  /* =====================================================================
     1. 我的设备
     ===================================================================== */
  OS.apps.register({
    id: "device",
    title: (cfg.apps.device && cfg.apps.device.title) || "我的设备",
    icon: (cfg.apps.device && cfg.apps.device.icon) || "device",
    tint: (cfg.apps.device && cfg.apps.device.tint) || "#5b8cff",
    width: (cfg.apps.device && cfg.apps.device.width) || 620,

    render: function (app) {
      var c = app.content || cfg.apps.device.content || {};

      var specs = (c.specs || []).map(function (row) {
        return '<div class="spec"><dt>' + t(row[0]) + "</dt><dd>" + t(row[1]) + "</dd></div>";
      }).join("");

      var meters = (c.storage || []).map(function (s) {
        var pct = Math.max(0, Math.min(100, Number(s.percent) || 0));
        return '<div class="meter">' +
          '<div class="meter__top"><b>' + t(s.label) + "</b><span>" + t(s.note || pct + "%") + "</span></div>" +
          '<div class="meter__track"><div class="meter__fill" style="width:' + pct + '%"></div></div>' +
          "</div>";
      }).join("");

      return '<div class="app-intro">' +
          '<p class="kicker">' + t(str(c.kicker, "系统信息")) + "</p>" +
          '<h1 class="h1">' + t(str(c.heading, "{{user}} 的设备")) + "</h1>" +
          (c.lede ? '<p class="lede">' + t(c.lede) + "</p>" : "") +
        "</div>" +
        '<section class="card">' +
          '<div class="card__head"><h2 class="h2">' + OS.icon("device") + "规格</h2></div>" +
          '<dl class="spec-list">' + specs + "</dl>" +
        "</section>" +
        (meters
          ? '<section class="card">' +
              '<div class="card__head"><h2 class="h2">' + OS.icon("image") + "存储</h2></div>" +
              meters +
            "</section>"
          : "");
    }
  });

  /* =====================================================================
     2. 消息
     ===================================================================== */
  OS.apps.register({
    id: "messages",
    title: (cfg.apps.messages && cfg.apps.messages.title) || "消息",
    icon: (cfg.apps.messages && cfg.apps.messages.icon) || "chat",
    tint: (cfg.apps.messages && cfg.apps.messages.tint) || "#e0698f",
    width: (cfg.apps.messages && cfg.apps.messages.width) || 680,

    render: function (app) {
      var c = app.content || cfg.apps.messages.content || {};
      var people = (c.people || []).map(function (p, i) {
        return '<button class="msgs__person' + (i === 0 ? " is-on" : "") + '" type="button" data-person="' + esc(p.id) + '">' +
            '<span class="msgs__avatar" style="--av:' + esc(p.color || "var(--accent)") + '">' +
              esc(p.avatar || String(p.name || "?").slice(0, 1)) +
            "</span>" +
            '<span class="msgs__meta"><b>' + esc(p.name) + "</b><span>" + esc(p.status || "") + "</span></span>" +
          "</button>";
      }).join("");

      return '<div class="msgs">' +
          '<aside class="msgs__list" aria-label="联系人">' + people + "</aside>" +
          '<div class="msgs__main">' +
            '<div class="msgs__thread" role="log" aria-live="polite"></div>' +
            '<form class="msgs__compose">' +
              '<input type="text" placeholder="' + esc(str(c.inputPlaceholder, "说点什么…")) +
                '" aria-label="输入消息" autocomplete="off">' +
              '<button class="msgs__send" type="submit" aria-label="' + esc(str(c.sendLabel, "发送")) + '">' +
                OS.icon("arrow") +
              "</button>" +
            "</form>" +
          "</div>" +
        "</div>";
    },

    mount: function (el, body, app) {
      var c = app.content || cfg.apps.messages.content || {};
      var people = c.people || [];
      if (!people.length) return;

      // 深拷贝一份：发消息只改内存，不动 config
      var data = people.map(function (p) {
        return {
          id: p.id,
          name: p.name,
          messages: (p.messages || []).map(function (m) {
            return { from: m.from, text: m.text, time: m.time };
          })
        };
      });

      var list = body.querySelector(".msgs__list");
      var thread = body.querySelector(".msgs__thread");
      var input = body.querySelector(".msgs__compose input");
      var current = data[0].id;

      body.classList.add("win__body--fill");

      var timeFmt;
      try {
        timeFmt = new Intl.DateTimeFormat(cfg.meta.locale || "zh-CN", {
          hour: "2-digit", minute: "2-digit", hour12: false, timeZone: cfg.meta.timeZone
        });
      } catch (err) {
        timeFmt = { format: function () { return ""; } };
      }

      function threadOf(id) {
        for (var i = 0; i < data.length; i++) if (data[i].id === id) return data[i];
        return data[0];
      }

      function drawThread() {
        var person = threadOf(current);
        thread.innerHTML = person.messages.map(function (m) {
          var cls = "bubble" + (m.from === "me" ? " is-me" : "");
          return '<div class="' + cls + '">' +
              esc(m.text) +
              (m.time ? "<time>" + esc(m.time) + "</time>" : "") +
            "</div>";
        }).join("");
        thread.scrollTop = thread.scrollHeight;
      }

      function drawList() {
        OS.$$(".msgs__person", list).forEach(function (btn) {
          btn.classList.toggle("is-on", btn.dataset.person === current);
        });
      }

      drawThread();
      drawList();

      list.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-person]");
        if (!btn) return;
        current = btn.dataset.person;
        drawList();
        drawThread();
      });

      body.querySelector(".msgs__compose").addEventListener("submit", function (e) {
        e.preventDefault();
        var text = input.value.trim();
        if (!text) return;
        threadOf(current).messages.push({ from: "me", text: text, time: timeFmt.format(new Date()) });
        input.value = "";
        drawThread();
        input.focus();
      });
    }
  });

  /* =====================================================================
     3. 浏览器
     ===================================================================== */
  OS.apps.register({
    id: "browser",
    title: (cfg.apps.browser && cfg.apps.browser.title) || "浏览器",
    icon: (cfg.apps.browser && cfg.apps.browser.icon) || "globe",
    tint: (cfg.apps.browser && cfg.apps.browser.tint) || "#2f7df6",
    width: (cfg.apps.browser && cfg.apps.browser.width) || 880,

    render: function (app) {
      var c = app.content || cfg.apps.browser.content || {};
      var site = c.site || {};
      var byId = {};
      (c.articles || []).forEach(function (a) { byId[a.id] = a; });

      var bookmarks = (c.bookmarks || []).map(function (id) {
        var a = byId[id];
        if (!a) return "";
        return '<button class="browser__bm" type="button" data-article="' + esc(a.id) + '">' +
            '<span class="browser__bm-dot"></span>' + esc(a.short || a.tag || a.title) +
          "</button>";
      }).join("");

      return '<div class="browser">' +
          '<div class="browser__tabs">' +
            '<div class="browser__tab is-on">' +
              '<span class="browser__fav">' + OS.icon("globe") + "</span>" +
              '<span class="browser__tab-label">' + esc(site.name || "首页") + "</span>" +
            "</div>" +
            '<button class="browser__newtab" type="button" data-nav="home" aria-label="回到首页">+</button>' +
          "</div>" +

          '<div class="browser__bar">' +
            '<div class="browser__nav">' +
              '<button type="button" data-nav="back" aria-label="后退" disabled>' + OS.icon("back") + "</button>" +
              '<button type="button" data-nav="forward" aria-label="前进" disabled>' + OS.icon("forward") + "</button>" +
              '<button type="button" data-nav="reload" aria-label="刷新">' + OS.icon("reload") + "</button>" +
            "</div>" +
            '<div class="browser__url">' + OS.icon("lock") +
              '<span class="browser__host"></span><span class="browser__path"></span>' +
            "</div>" +
            '<button class="browser__star" type="button" data-nav="home" aria-label="回到首页">' +
              OS.icon("star") + "</button>" +
          "</div>" +

          '<div class="browser__bookmarks">' + bookmarks + "</div>" +
          '<div class="browser__view" tabindex="0"></div>' +
        "</div>";
    },

    mount: function (el, body, app) {
      var c = app.content || cfg.apps.browser.content || {};
      var site = c.site || {};
      var articles = c.articles || [];

      var view = body.querySelector(".browser__view");
      var hostEl = body.querySelector(".browser__host");
      var pathEl = body.querySelector(".browser__path");
      var tabLabel = body.querySelector(".browser__tab-label");
      var backBtn = body.querySelector('[data-nav="back"]');
      var fwdBtn = body.querySelector('[data-nav="forward"]');
      var reloadBtn = body.querySelector('[data-nav="reload"]');

      body.classList.add("win__body--fill", "win__body--flush");

      var stack = [{ id: null }];
      var cursor = 0;

      function findArticle(id) {
        for (var i = 0; i < articles.length; i++) if (articles[i].id === id) return articles[i];
        return null;
      }

      function homeHTML() {
        var cards = articles.map(function (a) {
          return '<button class="news__item" type="button" data-article="' + esc(a.id) + '">' +
              '<span class="news__meta">' +
                '<span class="news__date">' + esc(a.date) + "</span>" +
                (a.tag ? '<span class="news__tag">' + esc(a.tag) + "</span>" : "") +
              "</span>" +
              '<span class="news__title">' + esc(a.title) + "</span>" +
              '<span class="news__summary">' + esc(a.summary) + "</span>" +
              '<span class="news__more">阅读全文' + OS.icon("arrow") + "</span>" +
            "</button>";
        }).join("");

        return '<section class="page">' +
            '<header class="page__hero">' +
              '<p class="kicker">' + esc(site.category || "首页") + "</p>" +
              '<h2 class="page__title">' + esc(site.name || "") + "</h2>" +
              (site.tagline ? '<p class="page__lede">' + esc(site.tagline) + "</p>" : "") +
            "</header>" +
            '<div class="news">' + cards + "</div>" +
            (site.note ? '<p class="page__source">' + esc(site.note) + "</p>" : "") +
          "</section>";
      }

      function articleHTML(a) {
        var paragraphs = (a.body || []).map(function (p) {
          return '<p class="page__p">' + esc(p) + "</p>";
        }).join("");

        return '<article class="page">' +
            '<button class="page__back" type="button" data-nav="home">' +
              OS.icon("back") + "返回首页" +
            "</button>" +
            (a.date ? '<p class="page__date">' + esc(a.date) + "</p>" : "") +
            '<h2 class="page__title">' + esc(a.title) + "</h2>" +
            (a.summary ? '<p class="page__lede">' + esc(a.summary) + "</p>" : "") +
            paragraphs +
            (a.source ? '<p class="page__source">' + esc(a.source) + "</p>" : "") +
          "</article>";
      }

      function paint(animate) {
        var entry = stack[cursor];
        var article = entry.id ? findArticle(entry.id) : null;

        view.innerHTML = article ? articleHTML(article) : homeHTML();
        hostEl.textContent = (site.url || "example.com").replace(/^https?:\/\//, "");
        pathEl.textContent = article ? "/history/" + article.id : "/";
        tabLabel.textContent = article ? (article.short || article.title) : (site.name || "首页");
        backBtn.disabled = cursor <= 0;
        fwdBtn.disabled = cursor >= stack.length - 1;
        view.scrollTop = 0;

        if (animate !== false && !OS.reduced) {
          view.classList.remove("is-enter");
          void view.offsetWidth;             // 强制回流，让动画能重新触发
          view.classList.add("is-enter");
        }
      }

      function go(id) {
        if (stack[cursor].id === id) return;
        stack = stack.slice(0, cursor + 1);
        stack.push({ id: id });
        cursor = stack.length - 1;
        paint();
      }

      function back() { if (cursor > 0) { cursor--; paint(); } }
      function forward() { if (cursor < stack.length - 1) { cursor++; paint(); } }

      function spin() {
        if (OS.reduced) return;
        reloadBtn.classList.remove("is-spinning");
        void reloadBtn.offsetWidth;
        reloadBtn.classList.add("is-spinning");
        window.setTimeout(function () { reloadBtn.classList.remove("is-spinning"); }, 640);
      }

      body.addEventListener("click", function (e) {
        var navBtn = e.target.closest("[data-nav]");
        if (navBtn) {
          var act = navBtn.dataset.nav;
          if (act === "back") back();
          else if (act === "forward") forward();
          else if (act === "home") go(null);
          else if (act === "reload") { spin(); paint(); }
          return;
        }
        var link = e.target.closest("[data-article]");
        if (link) go(link.dataset.article);
      });

      paint(false);
    }
  });

  /* =====================================================================
     4. 备忘录
     ===================================================================== */
  OS.apps.register({
    id: "notes",
    title: (cfg.apps.notes && cfg.apps.notes.title) || "备忘录",
    icon: (cfg.apps.notes && cfg.apps.notes.icon) || "notes",
    tint: (cfg.apps.notes && cfg.apps.notes.tint) || "#e5a339",
    width: (cfg.apps.notes && cfg.apps.notes.width) || 620,

    render: function (app) {
      var c = app.content || cfg.apps.notes.content || {};
      var max = Number(c.maxLength) || 2000;
      return '<div class="app-intro">' +
          '<p class="kicker">Notes</p>' +
          '<h1 class="h1">' + t(str(c.heading, "随手记")) + "</h1>" +
          (c.lede ? '<p class="lede">' + t(c.lede) + "</p>" : "") +
        "</div>" +
        '<div class="note">' +
          '<textarea class="note__area" maxlength="' + max + '" placeholder="' +
            esc(str(c.placeholder, "写点什么…")) + '" aria-label="备忘录正文"></textarea>' +
          '<div class="note__foot">' +
            '<span class="note__count"><b>0</b> / ' + max + "</span>" +
            '<span class="note__actions">' +
              '<button class="btn" type="button" data-note="clear">清空</button>' +
              '<button class="btn btn--primary" type="button" data-note="save">' + OS.icon("spark") + "保存</button>" +
            "</span>" +
          "</div>" +
        "</div>";
    },

    mount: function (el, body, app) {
      var c = app.content || cfg.apps.notes.content || {};
      var area = body.querySelector(".note__area");
      var count = body.querySelector(".note__count b");
      var KEY = "note";

      var saved = OS.store.get(KEY, null);
      area.value = typeof saved === "string" ? saved : (c.seed || "");
      updateCount();

      function updateCount() { count.textContent = String(area.value.length); }

      function save(silent) {
        OS.store.set(KEY, area.value);
        if (!silent) OS.toast("已保存到本浏览器");
      }

      area.addEventListener("input", updateCount);
      area.addEventListener("blur", function () { save(true); });

      body.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-note]");
        if (!btn) return;
        if (btn.dataset.note === "save") save(false);
        if (btn.dataset.note === "clear") {
          area.value = "";
          updateCount();
          save(true);
          OS.toast("已清空");
          area.focus();
        }
      });
    }
  });

  /* =====================================================================
     5. 个性化
     ===================================================================== */
  OS.apps.register({
    id: "personalize",
    title: (cfg.apps.personalize && cfg.apps.personalize.title) || "个性化",
    icon: (cfg.apps.personalize && cfg.apps.personalize.icon) || "settings",
    tint: (cfg.apps.personalize && cfg.apps.personalize.tint) || "#2ba37f",
    width: (cfg.apps.personalize && cfg.apps.personalize.width) || 640,

    render: function (app) {
      var c = app.content || cfg.apps.personalize.content || {};
      var labels = c.sections || {};

      var palettes = Object.keys(cfg.palettes || {}).map(function (key) {
        var p = cfg.palettes[key];
        return '<button class="swatch" type="button" data-pick="palette" data-value="' + key + '" aria-pressed="false" ' +
            'style="--c1:' + esc(p.accent) + ";--c2:" + esc(p.accent2 || p.accent) + '">' +
            '<span class="swatch__dot"></span>' + esc(p.label || key) +
          "</button>";
      }).join("");

      var walls = Object.keys(cfg.wallpapers || {}).map(function (key) {
        var w = cfg.wallpapers[key];
        return '<button class="wall-card" type="button" data-pick="wallpaper" data-value="' + key + '" aria-pressed="false">' +
            '<span class="wall-card__view" style="background:' + esc(w.preview || "var(--glass-flat)") + '"></span>' +
            '<span class="wall-card__label">' + esc(w.label || key) + "</span>" +
          "</button>";
      }).join("");

      return '<div class="app-intro">' +
          '<p class="kicker">Personalize</p>' +
          '<h1 class="h1">' + t(str(c.heading, "调整外观")) + "</h1>" +
          (c.lede ? '<p class="lede">' + t(c.lede) + "</p>" : "") +
        "</div>" +

        '<div class="pref">' +
          '<div class="pref__label">' + OS.icon("sun") + esc(str(labels.mode, "外观模式")) + "</div>" +
          '<div class="segmented">' +
            '<button type="button" data-pick="mode" data-value="light" aria-pressed="false">' + OS.icon("sun") + "明亮</button>" +
            '<button type="button" data-pick="mode" data-value="dark" aria-pressed="false">' + OS.icon("moon") + "昏暗</button>" +
          "</div>" +
        "</div>" +

        '<div class="pref">' +
          '<div class="pref__label">' + OS.icon("spark") + esc(str(labels.palette, "强调色")) + "</div>" +
          '<div class="swatches">' + palettes + "</div>" +
        "</div>" +

        '<div class="pref">' +
          '<div class="pref__label">' + OS.icon("image") + esc(str(labels.wallpaper, "壁纸")) + "</div>" +
          '<div class="walls">' + walls + "</div>" +
        "</div>" +

        '<div class="pref">' +
          '<button class="btn" type="button" data-reset>' + OS.icon("spark") +
            esc(str(labels.reset, "恢复默认外观")) + "</button>" +
        "</div>";
    },

    mount: function (el, body) {
      function sync() {
        var s = OS.theme.state;
        OS.$$("[data-pick]", body).forEach(function (btn) {
          var kind = btn.dataset.pick;
          btn.setAttribute("aria-pressed", String(s[kind] === btn.dataset.value));
        });
      }

      body.addEventListener("click", function (e) {
        var pick = e.target.closest("[data-pick]");
        if (pick) {
          var patch = {};
          patch[pick.dataset.pick] = pick.dataset.value;
          OS.theme.apply(patch);
          if (pick.dataset.pick === "mode") {
            OS.toast(pick.dataset.value === "dark" ? "已切换到昏暗模式" : "已切换到明亮模式", "moon");
          }
          return;
        }
        if (e.target.closest("[data-reset]")) {
          OS.theme.reset();
          OS.toast("已恢复默认外观");
        }
      });

      function onTheme() {
        if (!el.isConnected) {
          document.removeEventListener("os:theme", onTheme);
          return;
        }
        sync();
      }

      document.addEventListener("os:theme", onTheme);
      sync();
    }
  });

  /* =====================================================================
     6. 关于
     ===================================================================== */
  OS.apps.register({
    id: "about",
    title: (cfg.apps.about && cfg.apps.about.title) || "关于",
    icon: (cfg.apps.about && cfg.apps.about.icon) || "info",
    tint: (cfg.apps.about && cfg.apps.about.tint) || "#7b5cff",
    width: (cfg.apps.about && cfg.apps.about.width) || 620,

    render: function (app) {
      var c = app.content || cfg.apps.about.content || {};

      var features = (c.features || []).map(function (row) {
        return "<li>" + OS.icon("spark") + "<span><b>" + esc(row[0]) + "</b> · " + esc(row[1]) + "</span></li>";
      }).join("");

      var links = (c.links || []).map(function (l) {
        return '<a class="btn" href="' + esc(l.href) + '" target="_blank" rel="noopener">' +
            OS.icon("arrow") + esc(l.label) + "</a>";
      }).join("");

      return '<div class="about__mark">' + OS.icon("grid") + "</div>" +
        '<div class="app-intro">' +
          '<h1 class="h1">' + t(str(c.heading, "GlassOS")) +
            ' <span class="muted">' + t(str(c.version, "")) + "</span></h1>" +
          (c.lede ? '<p class="lede">' + t(c.lede) + "</p>" : "") +
        "</div>" +
        '<section class="card">' +
          '<div class="card__head"><h2 class="h2">' + OS.icon("spark") + "特性</h2></div>" +
          '<ul class="about__list">' + features + "</ul>" +
        "</section>" +
        (c.snippet
          ? '<section class="card">' +
              '<div class="card__head"><h2 class="h2">' + OS.icon("notes") + "改这里就够了</h2></div>" +
              '<pre class="snippet">' + esc(c.snippet) + "</pre>" +
            "</section>"
          : "") +
        (links ? '<div class="about__links">' + links + "</div>" : "") +
        (c.footer ? '<p class="muted" style="margin-top:14px">' + t(c.footer) + "</p>" : "");
    }
  });

})();
