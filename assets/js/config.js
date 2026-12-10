/* =========================================================================
 * config.js — 模板唯一需要改的文件
 *
 * 桌面图标、Dock 顺序、五个 App 的文案与内容、配色、壁纸、默认外观，
 * 全部集中在这里。改完刷新即可，不需要构建。
 *
 * 占位符：字符串里写 {{user}} 会在渲染时替换成 meta.user，
 *        也可以自己加键，例如 meta.project，然后写 {{project}}。
 * ========================================================================= */

window.GLASS_OS_CONFIG = {

  /* ---------- 1. 站点信息 ---------- */
  meta: {
    name: "GlassOS",                       // 开始菜单里的产品名
    user: "老师",                          // 会被 {{user}} 引用
    tagline: "柔光玻璃 · 纯前端桌面模板",   // 开始菜单副标题
    version: "1.0.0",
    locale: "zh-CN",
    timeZone: "Asia/Shanghai",             // 时钟用，改成本地时区
    storagePrefix: "glassos:",             // localStorage 前缀，换站点时改掉可避免串数据
    boot: {
      title: "GlassOS",
      subtitle: "正在启动桌面…",
      openApp: "device",                   // 开机后自动打开的 App，设 null 则只显示桌面
      openOnMobile: false                  // 手机上不自动开窗，留出图标空间
    },
    documentTitle: "GlassOS · 柔光玻璃桌面模板"
  },

  /* ---------- 2. 默认外观（用户改过会存进 localStorage 覆盖这里） ---------- */
  defaults: {
    mode: "light",        // light | dark
    palette: "azure",     // 见 palettes
    wallpaper: "bloom"    // 见 wallpapers
  },

  /* ---------- 3. 配色方案 ---------- */
  palettes: {
    azure:  { label: "蔚蓝", accent: "#4f7cff", accent2: "#8fb3ff" },
    sakura: { label: "樱粉", accent: "#e0698f", accent2: "#ffa9c5" },
    mint:   { label: "薄荷", accent: "#1fa27f", accent2: "#7addc1" },
    amber:  { label: "暖橘", accent: "#d98724", accent2: "#f6c471" },
    violet: { label: "紫罗兰", accent: "#7b5cff", accent2: "#b9a7ff" }
  },

  /* ---------- 4. 壁纸 ----------
   * layers：从上层到下层拼成 CSS background，最后一层建议是覆盖全屏的实色渐变。
   * image ：可选，填图片路径（如 "assets/wallpapers/xxx.jpg"），会叠在 layers 之上。
   * preview：个性化面板里小预览块的背景。
   */
  wallpapers: {
    bloom: {
      label: "Bloom",
      ink: "dark",
      preview: "linear-gradient(135deg,#ffd9e8,#cfe2ff 55%,#d9fff0)",
      layers: [
        "radial-gradient(120% 90% at 8% 2%, rgba(255,213,232,.95), transparent 62%)",
        "radial-gradient(110% 85% at 94% 6%, rgba(198,224,255,.92), transparent 64%)",
        "radial-gradient(120% 100% at 46% 112%, rgba(208,255,240,.88), transparent 62%)",
        "linear-gradient(160deg,#f8fbff,#e8eefc 55%,#eef4ff)"
      ]
    },
    aurora: {
      label: "Aurora",
      ink: "light",
      preview: "linear-gradient(135deg,#2a2a6e,#3b6ea8 50%,#12304f)",
      layers: [
        "radial-gradient(90% 70% at 18% 8%, rgba(120,96,220,.75), transparent 62%)",
        "radial-gradient(85% 65% at 86% 14%, rgba(52,146,196,.65), transparent 62%)",
        "radial-gradient(90% 75% at 62% 100%, rgba(24,140,132,.55), transparent 64%)",
        "linear-gradient(160deg,#0b1020,#141b30 55%,#0a1222)"
      ]
    },
    mist: {
      label: "Mist",
      ink: "dark",
      preview: "linear-gradient(135deg,#eef3f7,#dbe6ec 55%,#e9f2ee)",
      layers: [
        "radial-gradient(100% 80% at 12% 6%, rgba(226,239,247,.95), transparent 64%)",
        "radial-gradient(100% 80% at 90% 12%, rgba(214,232,236,.9), transparent 62%)",
        "radial-gradient(110% 90% at 50% 108%, rgba(222,242,232,.9), transparent 62%)",
        "linear-gradient(165deg,#f4f8fb,#e2ebf1 58%,#eaf2f0)"
      ]
    },
    sunset: {
      label: "Sunset",
      ink: "dark",
      preview: "linear-gradient(135deg,#ffc59a,#ff9fb5 55%,#f8e0c8)",
      layers: [
        "radial-gradient(95% 75% at 16% 8%, rgba(255,190,140,.95), transparent 62%)",
        "radial-gradient(90% 70% at 84% 16%, rgba(255,150,186,.85), transparent 62%)",
        "radial-gradient(100% 85% at 50% 104%, rgba(255,214,170,.85), transparent 64%)",
        "linear-gradient(160deg,#fff6ee,#ffe4d4 55%,#ffdbe4)"
      ]
    }
  },

  /* ---------- 5. 桌面图标（顺序即排列顺序，一列 6 个） ---------- */
  desktop: {
    icons: [
      { app: "device",    label: "我的设备" },
      { app: "browser",   label: "浏览器" },
      { app: "messages",  label: "消息" },
      { app: "notes",     label: "备忘录" },
      { app: "personalize", label: "个性化" },
      { app: "about",     label: "关于" }
    ]
  },

  /* ---------- 6. Dock 顺序（不放的 App 只是不进 Dock，仍可从菜单打开） ---------- */
  dock: {
    order: ["device", "browser", "messages", "notes", "personalize", "about"]
  },

  /* =========================================================================
   * 7. App 列表
   *
   * 每个 App 的字段：
   *   title  ：窗口标题 / Dock 提示
   *   icon   ：图标 id（见 index.html 里的 <symbol id="i-...">）
   *   tint   ：图标底色
   *   width  ：初始宽度（px）
   *   content：这个 App 的内容，由 apps.js 里的渲染函数读取
   *   mount  ：可选，见 apps.js 中 messages / notes 的写法
   *
   * 新增 App：在这里加一项 + 在 apps.js 里 register 一个渲染函数 +
   *          把 id 加进 desktop.icons / dock.order。
   * ========================================================================= */
  apps: {

    /* ---------------- 我的设备 ---------------- */
    device: {
      title: "我的设备",
      icon: "device",
      tint: "#5b8cff",
      width: 620,
      content: {
        kicker: "系统信息",
        heading: "{{user}} 的桌面",
        lede: "这是一台虚构的设备。下面这些参数都来自 config.js，改成你自己的即可。",
        specs: [
          ["设备型号", "GlassBook 14"],
          ["处理器", "Soft-Light M2 · 12 核"],
          ["内存", "32 GB LPDDR5"],
          ["显示", "14.2″ 3024 × 1964"],
          ["系统", "GlassOS {{version}} · 纯前端"],
          ["时区", "{{timeZone}}"]
        ],
        storage: [
          { label: "本地磁盘 (C:)", percent: 68, note: "剩余 284 GB / 共 884 GB" },
          { label: "工作盘 (D:)", percent: 41, note: "剩余 318 GB / 共 540 GB" },
          { label: "备份盘 (E:)", percent: 87, note: "剩余 52 GB / 共 400 GB" }
        ]
      }
    },

    /* ---------------- 消息 ---------------- */
    messages: {
      title: "消息",
      icon: "chat",
      tint: "#e0698f",
      width: 680,
      content: {
        searchPlaceholder: "搜索联系人…",
        inputPlaceholder: "说点什么…",
        sendLabel: "发送",
        people: [
          {
            id: "lin",
            name: "小林",
            avatar: "林",
            color: "#6aa9ff",
            status: "在线",
            messages: [
              { from: "them", text: "老师，今天有空吗？有件事想当面问。", time: "14:02" },
              { from: "me", text: "有空，怎么了？", time: "14:03" },
              { from: "them", text: "……还是见面说吧。放学后在校门口等你。", time: "14:04" }
            ]
          },
          {
            id: "aya",
            name: "阿雅",
            avatar: "雅",
            color: "#ff9bb6",
            status: "刚活跃",
            messages: [
              { from: "them", text: "今天的作业好多啊……", time: "13:20" },
              { from: "me", text: "写完了吗？", time: "13:21" },
              { from: "them", text: "写完了！所以现在很闲，来聊天吧。", time: "13:22" }
            ]
          },
          {
            id: "rin",
            name: "凛",
            avatar: "凛",
            color: "#3fbfa2",
            status: "离线",
            messages: [
              { from: "them", text: "明天早上六点，老地方。", time: "昨天" },
              { from: "me", text: "这么早？", time: "昨天" },
              { from: "them", text: "早上的空气最好。", time: "昨天" }
            ]
          }
        ]
      }
    },

    /* ---------------- 浏览器 ---------------- */
    browser: {
      title: "浏览器",
      icon: "globe",
      tint: "#2f7df6",
      width: 880,
      content: {
        site: {
          name: "华夏记忆",
          category: "历史今日",
          tagline: "一些值得被记住的日子。点开任意一条，浏览器里会有完整页面。",
          url: "https://memory.example.com",
          note: "示例站点，用于演示浏览器 App 的渲染、前进后退与书签；内容为公开史实的简述。"
        },
        bookmarks: ["1945-09-03", "1949-10-01", "1997-07-01", "1999-12-20"],
        articles: [
          {
            id: "1945-09-03",
            date: "1945年9月3日",
            tag: "抗战胜利",
            short: "抗战胜利",
            title: "中国人民抗日战争胜利纪念日",
            summary: "1945年9月2日，日本在投降书上签字；中国人民抗日战争暨世界反法西斯战争胜利结束。2014年起，9月3日被确定为中国人民抗日战争胜利纪念日。",
            body: [
              "1945年8月15日，日本宣布无条件投降。9月2日，日本代表在投降书上签字，中国人民抗日战争暨世界反法西斯战争胜利结束。",
              "中国是世界反法西斯战争的东方主战场。从1931年九一八事变起，中国人民进行了长达14年的浴血奋战，军民伤亡3500万以上，为战胜日本军国主义作出了巨大牺牲和贡献。",
              "2014年2月27日，全国人大常委会以立法形式将9月3日确定为中国人民抗日战争胜利纪念日，每年举行纪念活动，缅怀先烈、珍爱和平、开创未来。"
            ],
            source: "资料来源：全国人大常委会关于确定中国人民抗日战争胜利纪念日的决定、新华社公开报道"
          },
          {
            id: "1949-10-01",
            date: "1949年10月1日",
            tag: "开国大典",
            short: "新中国成立",
            title: "中华人民共和国成立",
            summary: "这一天，开国大典在北京天安门广场举行，中华人民共和国中央人民政府宣告成立。",
            body: [
              "1949年9月21日至30日，中国人民政治协商会议第一届全体会议在北平召开，通过《中国人民政治协商会议共同纲领》，确定国名、国旗、国歌与首都。",
              "10月1日下午三时，开国大典在天安门广场举行。毛泽东宣读《中华人民共和国中央人民政府公告》，五星红旗第一次在天安门广场升起。",
              "10月1日从此成为中华人民共和国国庆日。此后每年国庆，天安门广场都会举行升国旗仪式和群众庆祝活动。"
            ],
            source: "资料来源：新华社公开报道、《中国人民政治协商会议共同纲领》"
          },
          {
            id: "1997-07-01",
            date: "1997年7月1日",
            tag: "香港回归",
            short: "香港回归",
            title: "香港回归祖国",
            summary: "零时，中英两国政府香港政权交接仪式在香港会议展览中心举行，中国政府对香港恢复行使主权。",
            body: [
              "1984年12月19日，中英两国政府签署关于香港问题的联合声明，确认中国政府于1997年7月1日对香港恢复行使主权。",
              "1997年6月30日午夜至7月1日凌晨，政权交接仪式举行。7月1日零时，中华人民共和国国旗和香港特别行政区区旗升起，香港特别行政区成立。",
              "香港实行“一国两制”、“港人治港”、高度自治，保持原有的资本主义制度和生活方式，五十年不变。"
            ],
            source: "资料来源：中英关于香港问题的联合声明、新华社公开报道"
          },
          {
            id: "1999-12-20",
            date: "1999年12月20日",
            tag: "澳门回归",
            short: "澳门回归",
            title: "澳门回归祖国",
            summary: "零时，中葡两国政府澳门政权交接仪式举行，中国政府对澳门恢复行使主权。",
            body: [
              "1987年4月13日，中葡两国政府签署关于澳门问题的联合声明，确认中国政府于1999年12月20日对澳门恢复行使主权。",
              "1999年12月20日零时，政权交接仪式在澳门文化中心花园馆举行，中华人民共和国国旗和澳门特别行政区区旗升起，澳门特别行政区成立。",
              "澳门同样实行“一国两制”、“澳人治澳”、高度自治，保持原有的社会制度和生活方式不变。"
            ],
            source: "资料来源：中葡关于澳门问题的联合声明、新华社公开报道"
          },
          {
            id: "1978-12-18",
            date: "1978年12月18日",
            tag: "改革开放",
            short: "改革开放",
            title: "党的十一届三中全会召开",
            summary: "为期五天的会议作出把党和国家工作中心转移到经济建设上来、实行改革开放的历史性决策。",
            body: [
              "1978年12月18日至22日，党的十一届三中全会在北京召开，重新确立解放思想、实事求是的思想路线。",
              "全会作出把党和国家工作中心转移到经济建设上来、实行改革开放的历史性决策，中国由此进入改革开放和社会主义现代化建设新时期。",
              "此后四十余年，中国经济总量与人民生活水平大幅提升。改革开放被视为决定当代中国命运的关键一招。"
            ],
            source: "资料来源：《中国共产党简史》、新华社公开报道"
          }
        ]
      }
    },

    /* ---------------- 备忘录 ---------------- */
    notes: {
      title: "备忘录",
      icon: "notes",
      tint: "#e5a339",
      width: 620,
      content: {
        heading: "随手记",
        lede: "内容会自动存在本浏览器的 localStorage，刷新不丢。",
        placeholder: "写点什么……",
        maxLength: 2000,
        seed: "· 把 config.js 里的文案换成自己的\n· 在 palettes 里加一套配色\n· 换一张壁纸，试试 wallpaper.image"
      }
    },

    /* ---------------- 个性化 ---------------- */
    personalize: {
      title: "个性化",
      icon: "settings",
      tint: "#2ba37f",
      width: 640,
      content: {
        heading: "调整外观",
        lede: "所有改动即时生效，并存进本浏览器。",
        sections: {
          mode: "外观模式",
          palette: "强调色",
          wallpaper: "壁纸",
          reset: "恢复默认外观"
        }
      }
    },

    /* ---------------- 关于 ---------------- */
    about: {
      title: "关于",
      icon: "info",
      tint: "#7b5cff",
      width: 620,
      content: {
        heading: "GlassOS",
        version: "v{{version}}",
        lede: "一个用 HTML + CSS + 原生 JS 写的桌面系统模板，零依赖、零构建。",
        features: [
          ["柔光玻璃材质", "backdrop-filter 磨砂 + 噪点 + 跟随指针的柔光反射"],
          ["窗口管理器", "拖拽 / 聚焦 / 最小化到 Dock / 最大化 FLIP 动画 / Esc 关闭"],
          ["配置驱动", "内容全在 config.js，换文案、换配色、换壁纸都不用碰样式"],
          ["响应式", "≤720px 自动切成全屏面板 + 横向联系人列表"],
          ["可访问性", "键盘可达、aria 状态、尊重 prefers-reduced-motion"]
        ],
        snippet: '// assets/js/config.js\nmeta: { name: "你的系统", user: "你" },\npalettes: { azure: { label: "蔚蓝", accent: "#4f7cff", accent2: "#8fb3ff" } },',
        links: [
          { label: "查看 README", href: "README.md" },
          { label: "GitHub", href: "https://github.com/" }
        ],
        footer: "MIT License · 自由修改与分发"
      }
    }
  }
};
