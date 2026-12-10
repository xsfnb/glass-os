# GlassOS · 柔光玻璃桌面模板

> 在线预览：**https://xsfnb.github.io/glass-os/**

一个**纯前端**的桌面系统模板：柔光玻璃材质、可拖拽窗口管理器、Dock、配色与壁纸切换，内容全部由一份 `config.js` 驱动。
HTML + CSS + 原生 JS，**零依赖、零构建**，双击 `index.html` 就能跑。

![亮色桌面](shots/01-desktop.jpg)

<details>
<summary>更多截图（消息 / 浏览器 / 暗色 / 移动端）</summary>

![消息](shots/02-messages.jpg)
![浏览器](shots/10-browser-home.jpg)
![暗色模式](shots/05-dark.jpg)
![移动端](shots/07-mobile-messages.jpg)
![个性化](shots/04-personalize.jpg)

</details>

---

## ✨ 特性

| | |
| --- | --- |
| **柔光玻璃** | `backdrop-filter` 磨砂 + SVG 噪点 + 跟随指针的柔光反射 + 冷调长投影，明暗两套材质 |
| **窗口管理器** | 拖拽 / 双击标题栏最大化 / 最小化飞向 Dock / 最大化 FLIP 过渡 / 点击聚焦 / `Esc` 关闭最上层 |
| **内置浏览器** | 标签页、地址栏、书签栏、前进/后退/刷新；站内文章列表与正文都由 `config.apps.browser` 配置 |
| **动效** | 开窗弹簧缩放入场、胶囊 Toast、Dock 图标弹跳与运行指示点、壁纸交叉淡入、主题平滑过渡 |
| **配置驱动** | 文案、桌面图标、Dock 顺序、配色、壁纸、App 内容全在 `assets/js/config.js` |
| **响应式** | ≤720px 自动切成全屏面板 + 横向联系人列表，窗口按手机 App 的行为铺满 |
| **可访问性** | 键盘可达、`aria-pressed/expanded` 状态、可见焦点环、尊重 `prefers-reduced-motion` |
| **无外部资源** | 图标是内联 SVG sprite，字体走系统栈，离线可用 |

---

## 🚀 快速开始

```bash
# 方式一：直接双击 index.html（file:// 也能跑）

# 方式二：起个静态服务器（推荐，行为与线上一致）
python -m http.server 8080
# 然后打开 http://localhost:8080
```

不需要 `npm install`，没有构建步骤。

---

## 📁 目录结构

```
glass-os/
├── index.html              # 外壳：背景层、桌面、窗口层、Dock、开始菜单
├── assets/
│   ├── css/
│   │   ├── tokens.css      # 设计令牌：配色、圆角、玻璃、投影、动效时长
│   │   ├── base.css        # 重置、壁纸、噪点、玻璃基类、焦点样式
│   │   ├── desktop.css     # 桌面图标、Dock、开始菜单、Toast、开机/关机
│   │   ├── windows.css     # 窗口本体、标题栏、控件、移动端形态
│   │   └── apps.css        # 各 App 内部样式
│   └── js/
│       ├── config.js       # ★ 你唯一需要改的文件
│       ├── core.js         # 工具、存储、Toast、主题（配色/壁纸/明暗）、时钟
│       ├── wm.js           # 窗口管理器 + App 注册表
│       ├── apps.js         # 六个示例 App（设备/消息/浏览器/备忘录/个性化/关于）
│       └── shell.js        # 桌面图标、Dock、开始菜单、快捷键、开机流程
├── shots/                  # README 用的截图
├── LICENSE
└── README.md
```

---

## 🎛 5 分钟换成你自己的

90% 的自定义只需要动 `assets/js/config.js`。

### 1. 站点信息

```js
meta: {
  name: "GlassOS",                 // 开始菜单里的产品名
  user: "老师",                     // 文案里可用 {{user}} 引用
  tagline: "柔光玻璃 · 纯前端桌面模板",
  timeZone: "Asia/Shanghai",       // Dock 时钟
  storagePrefix: "glassos:",       // localStorage 前缀，换站点记得改
  boot: { title: "GlassOS", subtitle: "正在启动桌面…", openApp: "device", openOnMobile: false }
}
```

字符串里写 `{{user}}`、`{{version}}`、`{{timeZone}}` 会自动替换成 `meta` 里对应的值。

### 2. 配色与壁纸

```js
palettes: {
  ocean: { label: "海洋", accent: "#2f7df6", accent2: "#7fc4ff" }
},
wallpapers: {
  mypaper: {
    label: "我的壁纸",
    ink: "dark",                    // 桌面图标文字用深色（浅色壁纸请设 dark）
    preview: "linear-gradient(135deg,#ffd9e8,#cfe2ff)",
    layers: ["linear-gradient(160deg,#f8fbff,#e8eefc)"],
    image: "assets/wallpapers/mine.jpg"   // 可选：叠加一张图片
  }
}
```

`layers` 会按顺序拼成一个 CSS `background`（上层在前，最后一层建议是不透明的渐变）。
换配色不用碰 CSS——`core.js` 会把 `accent` 写进 `--accent` 等变量。

### 3. 桌面图标 / Dock

```js
desktop: { icons: [{ app: "device", label: "我的设备" }, …] },
dock:    { order: ["device", "messages", "notes", "personalize", "about"] }
```

### 4. 加一个自己的 App

1. `config.js` 里加一项：

```js
apps: {
  guestbook: {
    title: "留言板", icon: "notes", tint: "#3a86ff", width: 580,
    content: { heading: "来都来了", lede: "写点什么吧" }
  }
}
```

2. `apps.js` 里注册渲染函数：

```js
OS.apps.register({
  id: "guestbook",
  title: cfg.apps.guestbook.title,
  icon: "notes",
  render: function (app) { return '<h1 class="h1">' + app.content.heading + '</h1>'; },
  mount: function (el, body, app) { /* 绑定事件 */ }
});
```

3. 把 `guestbook` 加进 `desktop.icons` / `dock.order` 即可。

图标 id 来自 `index.html` 底部的 SVG sprite（`#i-device`、`#i-chat`…），加图标就在那里加一个 `<symbol>`。

### 5. 内置浏览器里放自己的内容

浏览器是一个「假站点」：主页是文章卡片，点开进入正文页，支持前进 / 后退 / 刷新 / 书签。

```js
apps: {
  browser: {
    content: {
      site: { name: "华夏记忆", url: "https://memory.example.com", category: "历史今日", tagline: "…" },
      bookmarks: ["1949-10-01", "1997-07-01"],          // 书签栏显示哪些文章
      articles: [
        {
          id: "1949-10-01",              // 同时是 URL 路径：/history/1949-10-01
          date: "1949年10月1日",
          tag: "开国大典",
          short: "新中国成立",           // 书签栏与标签页上的短标题
          title: "中华人民共和国成立",
          summary: "列表卡片上的一句话摘要",
          body: ["正文段落 1", "正文段落 2"],
          source: "资料来源：…"
        }
      ]
    }
  }
}
```

模板自带的 5 条内容是公开史实的简述（抗战胜利、新中国成立、香港回归、澳门回归、改革开放），
可以直接换成你自己的产品动态、公告或博客文章。

---

## ⌨️ 交互

| 操作 | 效果 |
| --- | --- |
| 点击桌面图标 / Dock | 打开或聚焦窗口 |
| 拖拽标题栏 | 移动窗口 |
| 双击标题栏 / `□` | 最大化 / 还原（带 FLIP 动画） |
| `—` | 最小化并飞向 Dock，Dock 上保留运行点 |
| `✕` / `Esc` | 关闭窗口（`Esc` 关的是最上层） |
| `Ctrl/⌘ + K` 或 `/` | 打开开始菜单并聚焦搜索 |
| `Enter`（搜索框内） | 打开第一个匹配项 |

外观选择（明暗 / 配色 / 壁纸）会存进 `localStorage`，刷新后保留。

---

## 🌐 部署到 GitHub Pages

```bash
git init && git add -A && git commit -m "feat: GlassOS 柔光玻璃桌面模板"
git branch -M main
git remote add origin https://github.com/<你的账号>/<仓库名>.git
git push -u origin main
```

然后在仓库 **Settings → Pages**：Source 选 `Deploy from a branch`，分支 `main` / 目录 `/ (root)`，保存后等一分钟即可。

因为全是相对路径，仓库名带子路径也能正常工作；想放项目页根目录以外的路径，改 `index.html` 里的 `assets/...` 前缀即可。

---

## 🧪 兼容性与取舍

- 目标浏览器：Chrome / Edge 111+、Safari 16.4+、Firefox 113+（`backdrop-filter`、`color-mix`、Web Animations API）。
- 玻璃效果依赖 `backdrop-filter`：低端设备若掉帧，可把 `tokens.css` 里的 `--glass-blur` 调到 `12px` 左右，或直接改成半透明纯色。
- 所有状态都在浏览器本地（`localStorage`），**没有后端**。想多人共享内容，接一个静态 JSON 或任意 API 即可。
- 移动端把窗口变成全屏面板；桌面端的自由拖拽在触屏上依然可用（Pointer Events）。

---

## 📄 License

MIT —— 可自由用于个人或商业项目，保留版权声明即可。详见 [LICENSE](LICENSE)。

示例文案、图标与壁纸均为原创占位，可随意替换。
