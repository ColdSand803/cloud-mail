# antfu.me 风格拆解（用于 cloud-mail 主题改造）

参照源：`D:\dev\antfu-co1dsand`（antfu.me 的 fork）
目标：`D:\dev\cloud-mail\mail-vue`

## 技术栈差异（决定了哪些能直接搬）

| | 参照源 | cloud-mail |
|---|---|---|
| 样式方案 | UnoCSS（presetWind3 + Attributify + Icons） | 原生 CSS/SCSS + Element Plus 变量 |
| 组件库 | 无，全手写 | Element Plus 2.13 |
| 暗色 | `html.dark` + `useDark()` | `html.dark` + `store/ui.js` |
| 主题切换动画 | View Transition + circle clip-path | 已有同款实现（`style.css:174-212`） |
| 图标 | UnoCSS presetIcons，`i-ri-*` | `@iconify/vue`，多套混用 |

暗色开关机制和主题切换动画两边是一致的，改造不用动这层。真正要换的是颜色系统、
层级表达方式和动效语言这三块。

## 一、五条核心原则

1. **色彩靠透明度，不靠色板。** 全站主色调只有黑、白、一个中性灰 `#888`。所有层级
   差异用 opacity 和 alpha 通道叠出来，不是准备五档灰色变量。
2. **一个边框值走通明暗两套。** `border-base` = `border-[#8884]`，即
   `rgba(136,136,136,0.27)`。灰色在白底上偏深、在黑底上偏浅，同一个值天然成立，
   于是不需要 `--light-border` / `--dark-border` 两套值。
3. **不用卡片。** 没有容器边框、没有背景填充分层、没有阴影。内容直接落在页面背景上，
   靠留白和字号分区。阴影全站只出现在 tooltip / dropdown 上。
4. **入场动画是签名。** `slide-enter` 上移淡入 + 级联延迟，几乎每个列表和标题都挂。
5. **hover 只有两种反馈。** 透明度升到 100，或浮起一层 `#88888811` 的背景。没有位移、
   没有缩放、没有变色。

## 二、颜色系统

### 页面级（`src/styles/main.css`）

```css
:root {
  --c-bg: #fff;
  --c-scrollbar: #eee;
  --c-scrollbar-hover: #bbb;
  color-scheme: light dark;
}
html.dark {
  --c-bg: #050505;        /* 不是纯黑，抬起 5 点 */
  --c-scrollbar: #111;
  --c-scrollbar-hover: #222;
  color-scheme: dark;
}
::selection { background: #8884; }
```

正文颜色在 `<body>` 上给：`text-gray-700 dark:text-gray-200`，不是纯黑纯白。

### 内容级（`src/styles/markdown.css`）

四档前景色，靠 `--fg-*` 命名深浅，明暗两套镜像：

```css
.prose {
  --fg-light: #888;   /* 辅助信息 */
  --fg: #555;         /* 正文 */
  --fg-deep: #222;    /* 强调、加粗、h2 */
  --fg-deeper: #000;  /* h1、链接 */
}
html.dark .prose {
  --fg-light: #888;   /* 中性灰不翻转 */
  --fg: #bbb;
  --fg-deep: #ddd;
  --fg-deeper: #fff;
}
```

`--fg-light` 明暗同值，这是整套配色的支点：中性灰不需要翻转。

### 强调色

只在 hover 时出现，平时不占位。`btn-blue` 平时是 op50 + 灰边框，hover 才亮出蓝色文字
和 `bg-blue/10` 背景。品牌色不做主视觉，做交互反馈。

### 灰阶速查

| 值 | 用途 |
|---|---|
| `#8881` | 代码高亮行背景、极淡填充 |
| `#8882` | magic-link 背景、表格分隔线 |
| `#8883` | magic-link hover、按钮 hover 背景 |
| `#8884` | 通用边框、选中文字背景 |
| `#8885` | 高亮词边框 |
| `#88888811` | 卡片 hover 浮起 |
| `#888` | 中性灰基准、进度条 |

## 三、字体

```ts
presetWebFonts({
  fonts: {
    sans: 'Inter',              // 正文
    mono: 'DM Mono',            // 代码、装饰性 CLI 文本
    condensed: 'Roboto Condensed',  // magic-link 等紧凑标签
    wisper: 'Bad Script',       // 手写点缀
  },
  processors: createLocalFontProcessor(),  // 字体本地化，不打外部请求
})
```

代码块字体栈：`'DM Mono', 'Input Mono', 'Fira Code', monospace`。

排版规格（`prose.css`）：正文 `1rem / 1.75`，宽度上限 `65ch`。h1 `2.25em / 800`，
h2 `1.5em / 700`，h3 `1.25em / 600 + op70`，h6 大写 + `letter-spacing: 2px` + op50。

有个细节值得抄：`em` 被重定义成衬线体 + 加深色 + `1.05em`，斜体成了视觉重音而非单纯倾斜。

## 四、透明度层级表

这是整套设计里最该照搬的一张表。层级不靠颜色变量，靠固定的几档 opacity：

| 档位 | 语义 | 出现位置 |
|---|---|---|
| `op100` | 激活、hover 终态 | 当前导航项、hover 后 |
| `op75` | 次要但需可读 | 图标前缀、TOC 链接 |
| `op60` | 导航常态 | `.nav a`、`a.item` |
| `op50` | 元信息 | 日期、时长、footer、副标题、按钮常态 |
| `op40` | 更弱的元信息 | 平台名、地点 |
| `op35` / `op20` | 装饰文字 | 年份大字（明/暗） |
| `op30` → `op0` | 条件显隐 | 回顶按钮（滚动 300px 前后） |
| `op20` → `op50` | 未激活可点 | SubNav 非当前项及其 hover |
| `op10` | 极淡装饰 | 文章列表年份描边字 |

## 五、动效

### slide-enter：签名动画

```css
@keyframes slide-enter {
  0%  { translate: 0 10px; opacity: 0; }
  to  { translate: 0 0;    opacity: 1; }
}
```

上移 10px 淡入，`animation: slide-enter 1s both 1`。级联通过三个变量控制：

```css
--enter-stage: 0;      /* 第几个，由 JS 或 nth-child 给 */
--enter-step: 90ms;    /* 每级间隔，列表里常压到 60ms */
--enter-initial: 0ms;  /* 整体起始延迟 */
animation-delay: calc(var(--enter-initial) + var(--enter-stage) * var(--enter-step));
```

三种挂法：`slide-enter-content` 父容器自动给子元素编号（CSS 预置 1-20 档）；
`slide-enter` + 内联 `--enter-stage` 手动指定（列表用这种）；`slide-enter-50` 这类
UnoCSS 动态规则。整段包在 `@media (prefers-reduced-motion: no-preference)` 里，
并留了 `html.no-sliding` 全局逃生阀。

### 过渡时长

| 时长 | 场景 |
|---|---|
| 0.2s ease | 导航 opacity、fade、`a.item` |
| 0.3s | 链接下边框 |
| 400ms | 主题切换 clip-path、TOC 锚点 |
| 500ms | 代码高亮行背景 |
| 700ms | TOC 展开 |

## 六、组件模式

### shortcuts（`unocss.config.ts`）

```ts
shortcuts: [
  {
    'bg-base': 'bg-white dark:bg-black',
    'color-base': 'text-black dark:text-white',
    'border-base': 'border-[#8884]',
  },
  [/^btn-(\w+)$/, ([_, color]) =>
    `op50 px2.5 py1 transition-all duration-200 ease-out no-underline!
     hover:(op100 text-${color} bg-${color}/10) border border-base! rounded`],
]
```

三个 base shortcut 是整套主题的原语。cloud-mail 应该建立对应的三个 CSS 变量。

### 导航

`.nav a` 常态 op60，hover op100，`color: inherit`，无下划线，`transition: opacity 0.2s ease`。
右侧用 `grid-auto-flow: column` + `grid-gap: 1.2rem`。窄屏文字换图标（`lt-md:hidden`
配 `md:hidden`），不做汉堡菜单。

### 链接

正文链接不用颜色区分，用 `border-bottom: 1px solid rgba(125,125,125,0.3)`，hover 时
边框变成 `var(--fg)`。列表项链接（`a.item`）反过来：强制去掉下边框，只用 op60→op100。

### 卡片（项目网格）

```css
.project-grid a.item {
  background: transparent;
  padding: 0.5rem 0.875rem 0.875rem;
  border-radius: 6px;
}
.project-grid a.item:hover { background: #88888811; }
```

无边框无阴影，只在 hover 浮起一层几乎看不见的灰。圆角 6px。

### 装饰性大字

分组标题（年份、分类名）用超大号描边空心字压在内容后面：

```html
<span text-8em color-transparent absolute left--3rem top--2rem
      font-bold text-stroke-2 text-stroke-hex-aaa op10>2026</span>
```

容器 `select-none pointer-events-none`，纯装饰不干扰交互。

### 滚动条

6px 宽，圆角 10px，track 用 `--c-bg` 融进背景，thumb 用 `--c-scrollbar`，hover 加深。
同时给 `scrollbar-color` 兼容 Firefox。

### 回顶按钮

`fixed right-3 bottom-3 w-10 h-10 rounded-full`，`hover-bg-hex-8883`，
滚动超 300px 才 `op30`，否则 `op0! pointer-events-none`。`print:hidden`。

### 浮层

全站唯一用阴影的地方：`box-shadow: 0 6px 30px #0000001a`，配
`bg-base color-base rounded border border-base`。

## 七、映射到 cloud-mail

现状：Element Plus 后台风格 —— 深蓝侧栏 `#001529`、Ant Design 主色 `#1890ff`、
八九个具名灰色变量、多处阴影（`--aside-right-border: 3px 0 5px rgba(0,21,41,.35)`）。
这和参照源是两种取向，改造清单：

### 变量收敛

`style.css` 里这些值可以塌缩成 alpha 灰：

| 现有变量 | 建议 |
|---|---|
| `--light-border` / `--dark-border` / `--light-border-color` / `--base-border-color` | 统一成一个 `rgba(136,136,136,0.27)`，明暗共用 |
| `--aside-backgound: #001529` | 改为跟随 `--el-bg-color`，侧栏靠右边框分隔而非深色块 |
| `--aside-right-border`（阴影） | 换成 1px 边框 |
| `--regular-text-color` / `--secondary-text-color` / `--form-desc-color` | 换成正文色 + opacity 档位 |
| `--email-hover-background: #F2F6FC` | 换成 `#88888811`，明暗共用 |
| `--extra-light-fill` / `--light-ill` / `--base-fill` | 参照源没有填充分层，能删则删 |

### 主色降级

`--el-color-primary: #1890ff` 从主视觉降为交互反馈色：选中态、hover 文字色、
`primary/10` 背景。侧栏激活项不再用实心蓝块，改成文字变主色 + 淡背景。

### 需要新增

- 三个原语变量：`--bg-base` / `--color-base` / `--border-base`
- `slide-enter` 关键帧 + 级联变量，挂到邮件列表项和页面标题上
- Inter + DM Mono 字体（现在 `body` 是系统字体栈，`--mono` 缺失）
- 统一圆角：参照源只用 4px（rounded）和 6px 两档

### 不建议照搬

- `65ch` 正文宽度限制 —— 邮件客户端是双栏/三栏布局，不是阅读页
- 装饰性描边大字 —— 后台工具里会显得吵
- ArtDots 背景生成艺术 —— 要引入 pixi.js + simplex-noise 两个依赖，
  为一张背景不值得（ArtPlum 是纯 Canvas 2D，零依赖，已搬，见下）
- 去掉全部容器边界 —— 邮件列表和详情区需要明确的分栏边界，这里应保留边框，
  只是把边框值换成中性灰

### 可以直接复用的

主题切换的 View Transition 已经在 `style.css:174-212` 实现好了，参照源那套
`toggleDark` 的 `endRadius` 算法（`Math.hypot(max(x, innerWidth-x), max(y, innerHeight-y))`）
可以核对一下 cloud-mail 的 `--vt-end-radius` 是否等价。

## 八、主题包机制（已实现）

配色不再写在 `style.css` 里，而是收进主题包。`src/theme/`：

```
theme/
  index.js            引擎：applyTheme / initTheme / getPackList
  packs/
    antfu.js          极简（本文档的配色取向）← 全局默认
    antfu.css         该包的附加样式，用 className 作用域
    default.js        经典蓝（= 改造前的配色，逐值照搬）
```

**全局默认是「极简」（antfu）。** 默认由 `theme/index.js` 里 `packs` 数组的
第一项决定，`DEFAULT_THEME_ID` 和 `getPack` 的兜底都从它派生。换默认只需调整
数组顺序，但要同步这两处兜底值，否则首屏会闪一下旧配色：

- `style.css` 的兜底 `:root` —— 取新默认包的**浅色**段
- `index.html` 的 `html.dark` fallback 底色、静态 `theme-color` meta、
  预涂色脚本无缓存分支里的暗色值

已经显式选过其他主题的用户不受影响 —— `initTheme` 读到存量 `themeId` 就照它走，
只有没存过选择的用户（含主题功能上线前的老用户）才会落到新默认。

主题包是一个普通 JS 对象，`light` / `dark` 两段结构相同：

| 字段 | 作用 |
|---|---|
| `id` | 唯一标识，存在 `uiStore.themeId` |
| `name` | `{ zh, en }`，选择器里跟界面语言走 |
| `className` | 可选。需要附带 CSS 时用它做作用域 |
| `<mode>.meta` | `theme-color` meta 值，分 desktop / mobile |
| `<mode>.vars` | CSS 变量表，主体 |
| `<mode>.login` | 登录页：`art` 取 `plum`（梅枝画布）或 `clouds`（飘云），`artColor` 是画布笔色；`glass` 决定表单面板是否走液态玻璃，`panelBg` 是玻璃的面板底色 |
| `<mode>.editor` | tinymce 在 iframe 里拿不到外层变量，显式给 |
| `<mode>.chart` | echarts 是 canvas，同样吃不到 CSS 变量。除了文字/轴线色，还含 `series`（分类系列色数组）和 `accent`（单系列图用色） |

变量以 inline style 写在 `documentElement` 上，优先级高于 element-plus 的
`dark/css-vars.css`，所以主题包能盖掉 EP 暗色默认值而不需要满地 `!important`。
切换时先按「所有包声明过的变量名并集」清场，再写入新值，避免上一个包设过、
新包没声明的变量残留。

**项目自定义变量（非 `--el-` 前缀）必须所有包都声明**，否则切过去就成空值。
`--el-` 前缀的可以只有一个包声明：另一个包不声明时会被清除，回落到
element-plus 自带的明暗默认值 —— 「经典蓝」包正是这么用的。

### 极简的主色是中性灰，不是蓝

极简包的主色是严格零饱和的等值灰（R=G=B），色板在 `antfu.js` 的 `GRAY` 常量里。
选中性而不是蓝色，是因为极简的表面全 Neutral，任何饱和色都会成为页面上
唯一的彩色，面积一大就难看。

暗色主色必须提亮（`#d4d4d4`）而不能压暗。原因：`--el-color-primary` 同时当
按钮底色和前景色用（分析页图标、light 版 tag、plain 按钮，都是 primary 色压
在 `primary-light-9` 底上）。若取暗灰，作前景时即使纯黑底也只有 2.7:1，
数学上过不了 AA。

代价是 primary 实底上的白字会看不见。`antfu.css` 里有一组限定选择器，
只在「底色确实是 primary」的组件上把 `--el-color-white` 改成 `#050505`，
作用域覆盖 button/checkbox/radio/pagination/alert/tag，不碰
danger/success/warning，也不碰 switch 的白色滑块（switch 开启态底色用
`--el-switch-on-color` 单独压暗到 `#525252`）。

浅色次要文字取 `#737373` 而不是参照源的 `#888`：后者在白底上只有 3.54:1，
前者 4.74:1，过 AA。

### 登录页背景：梅枝生成艺术

参照源的页面背景是「纯色底 + 一层画布生成艺术」，不用渐变：`--c-bg` 给纯白／
`#050505`，画布用 `ArtPlum`（梅枝分形）或 `ArtDots`（噪声点阵），首页在两者间随机。

cloud-mail 的登录页原本是蓝天白云（`--login-sky` 渐变 + 五个飘动的云朵 div）。
接主题包时这套被降饱和成灰底灰云，灰云压在灰渐变上几乎看不出形状 —— 既不像云，
也不是参照源那种干净的纯色底。所以极简包改成搬 `ArtPlum`：

| | 极简 | 经典蓝 |
|---|---|---|
| 底 | 纯色（`#ffffff` / `#050505`） | 蓝天渐变（原值） |
| 画布 | 梅枝，笔色 `rgba(136,136,136,.15)` | 无 |
| 云朵 | 不渲染 | 五个飘动 div（原样） |

选 `ArtPlum` 不选 `ArtDots`：前者纯 Canvas 2D，只用到已有的 `@vueuse/core`；
后者要 pixi.js + simplex-noise。

实现在 `src/components/art-plum/index.vue`，相对参照源有三处本地化：

1. **笔色从主题包取**，不写死 —— canvas 吃不到 CSS 变量，和 `chart` / `editor`
   同一个道理，所以放在 `<mode>.login.artColor`
2. **尊重 `prefers-reduced-motion`** —— 该设置下不逐帧生长，一次抽干队列直接画终态
3. **resize 防抖 + 宽度阈值**（120px）—— 移动端键盘弹出只改高度，不该触发重画

中心用 `radial-gradient(circle, transparent, black)` 做遮罩挖空，枝影只留在边缘，
不干扰居右的登录表单（表单 `z-index: 10`，画布 `z-index: 0` 且 `pointer-events: none`）。

管理员在后台上传了自定义背景图时，两种形态都不渲染 —— 这个优先级是原有行为，没动。

注意云朵那三个变量（`--login-cloud` / `-solid` / `-shadow`）**极简包故意不声明**。
这是「项目自定义变量必须所有包都声明」的一个例外：极简不渲染 `.cloud` 元素，
读它们的 CSS 规则根本不生效，`applyTheme` 的清场逻辑会把它们移除。`style.css`
的兜底 `:root` 同理只留 `--login-sky`。

### 登录页表单面板：液态玻璃

极简包的表单面板改成半透明 + `backdrop-filter: blur(20px)`，把背后的梅枝糊成一层
底纹。明暗两套的面板底色在包里给：

| | 面板底色 | 说明 |
|---|---|---|
| 浅色 | `rgba(255,255,255,0.55)` | 再透文字压在枝影上就到不了 AA |
| 暗色 | `rgba(5,5,5,0.5)` | 暗底比浅底吃得住透明 |

**玻璃透明度不再走 `loginOpacity`。** 那个设置项服务端默认 0.88、前端 store 默认 1.00，
两个值都太实，模糊等于白给。所以走玻璃的包（`login.glass` 为真）用包里调好的
`login.panelBg`，`loginOpacity` 在极简主题下失效；经典蓝 `glass: false`，保持原行为，
仍由管理员在系统设置里调。

不加 `saturate()`：参照源那套是零饱和的，面板背后只有中性灰枝影，没有饱和度可提。
玻璃的「厚度」靠一条 `inset 1px 0 0 rgba(255,255,255,0.08)` 的高光内边表达，窄屏
面板变成四边成框的卡片时高光改成描满一圈。

### 顺手修掉的 bug：登录页边框从来没画出来过

`--login-border` 原本存的是整条 shorthand（`1px solid rgba(...)`），但使用处是

```css
border-left: 1px solid var(--login-border);
```

展开后成了 `1px solid 1px solid rgba(...)`，非法值，整条声明被丢弃 —— 所以登录页那条
分隔边框在两个包里都没渲染过（经典蓝存的是 `none`，展开成 `1px solid none`，同样非法）。
现在变量只存颜色，经典蓝的「不要边框」用 `transparent` 表达。玻璃很依赖这条边，
不修的话面板边缘是糊的。

### 动态 logo：逐笔写出来

侧栏左上角和登录页表单顶部都挂了 co1dsand 手写签名，笔画沿笔顺逐段写出来。
实现在 `src/components/logo/index.vue`，**整份取自参照源**
（`antfu-co1dsand` 的 `src/components/Logo.vue`，commit `70c890f`
"trace logo reveal along the real pen centreline"），只打三处本地化补丁。

做法：遮罩就是笔顺本身 —— 每段落笔画一条走在笔画中线上的粗线（笔宽 3.6），
用 `stroke-dasharray` 走一遍来显影。关键细节是**一段落笔一个 `<path>` 元素**，
而不是一条 path 带多个子路径：SVG 在每个子路径处会重置 dash 图案，
写成子路径的话五段会同时起笔。

中线到不了约 1.5% 的墨迹（剪掉的毛刺、钝头笔画的外沿），所以最后一笔落下后
淡入一块 `settle` 白底补齐，静止态的签名才完整不缺角。收尾是整块墨迹淡出、
趁不可见时遮罩回卷，下一轮从白纸重新写，而不是倒着擦回去。

墨迹路径、中线数据和关键帧由参照源的 `scripts/logo-skeleton.py` 生成，
本项目原样搬运。`stroke-dasharray` 的值就是各段中线的弧长。**不要手改。**

三处本地化：

1. **笔色改成 `currentColor`**，跟着父元素文字色走 —— 侧栏吃
   `--aside-title-color`、登录页吃 `--el-text-color-primary`，
   于是不需要参照源那套 `.dark .ink` 分支
2. **遮罩 id 用 `useId()` 生成**：侧栏和登录页各挂一个实例，硬编码 id 会撞
3. **尺寸走 `size` prop**：参照源用 UnoCSS 的 `w-12 h-12`。用法是
   `<Logo :size="26"/>`，宽高与 `flex-shrink: 0` 都由组件内部给
   —— `flex-shrink` 是必需的，否则站点名一长就把签名挤扁（实测 6 倍长标题下
   仍稳定在 26px）。组件里**不要**写 `width/height: 100%`：那需要每个使用处
   再补一份尺寸 CSS，而两者同优先级，样式表顺序一变就可能互相覆盖

使用处只保留自己的布局需求，不再重复尺寸：

| 位置 | 用法 | 额外 CSS |
|---|---|---|
| `layout/aside/index.vue` | `<Logo :size="26"/>` | 无 |
| `views/login/index.vue` | `<Logo class="brand-logo" :size="44"/>` | `.brand-logo` 只管 `align-self` / `margin-bottom` / `color` |

侧栏那个替换掉了原来的 `mdi:email-outline` 信封图标。

#### 首屏 loading 的那份是生成的

`index.html` 里的首屏 loading 原本是一张静态 `mail-pwa.png`（通用邮件图标，
和签名是两个标记）。现在换成同一个签名，但**不能复用组件** —— 那块跑在
JS bundle 之前，用不了 Vue。

也不能用 `<img src="x.svg">`：外链 SVG 是独立文档，拿不到父页面的 `currentColor`
和 CSS 变量，而本项目的暗色是 `html.dark` 类驱动的、不是 `prefers-color-scheme`，
所以外链的笔色只能写死、跟不了主题。只有内联可行。

于是加了 `scripts/gen-loading-logo.cjs`：从组件里抽 8 条 path、5 段 dasharray
和全部关键帧，注入 `index.html` 的标记区。**数据源仍只有组件一处。**

```bash
pnpm gen:logo     # 改了组件后重跑
pnpm check:logo   # 只校验，index.html 与组件脱节时退出码 1
```

类名统一加 `lg-` 前缀，避免和 bundle 里的同名规则互相干扰。

两个坑：

- **行尾**：`index.html` 是 CRLF，脚本自身是 LF，直接注入会让 `--check` 反复误报
  （任何工具重写一次 `index.html` 就又变回 CRLF）。脚本会按目标文件的主流行尾输出
- **暗色 fallback**：预涂色脚本在**没有 `theme-vars` 缓存**时只加 `.dark` 类、
  不写变量。此时若只有 `color: var(--el-text-color-primary, #404040)` 一条，
  暗色下会拿 `#404040` 压在 `#050505` 上（约 1.6:1，等于看不见）。所以给
  `html.dark .loading-logo` 单独一档 `#e5e5e5`。实测四种组合
  （有/无缓存 × 明/暗）都对

#### 移植时踩的两个坑

**参照源整个文件是 CRLF。** 用带 `
` 的模式串做替换会静默失配 ——
第一次移植时笔色、`.dark` 分支、`.logo` 规则三处补丁全没打上，
而单行的替换（遮罩 id）却成功了，于是看起来像是移植过了。
先 `replace(/
/g, "
")` 归一化再替换（仓库存的是 LF）。

**验证时必须把动画当前值内联进克隆体。** 想量「此刻显影了多少」时，
如果把 svg 克隆成独立的 data-URL 再光栅化，**页面样式表不会跟过去** ——
scoped CSS 里的 `stroke-dashoffset` / `animation` 全部失效，
量到的是没有任何动画状态的默认态，不是屏幕上的任何一帧。
必须逐个元素把 `getComputedStyle` 读到的 dashoffset、settle 与 ink 的
opacity 写成属性，再序列化。

#### 实测

把播放速率设为 0、逐点设定 `currentTime` 采样（不靠 sleep 猜时间），
五段依次起笔，每段的 dashoffset 归零区间与源关键帧逐一对齐：

| nib | 归零区间(周期比) | 源关键帧 |
|---|---|---|
| nib-0 | 0.030 → 0.201 | 3% → 20.1% |
| nib-1 | 0.213 → 0.319 | 21.3% → 31.87% |
| nib-2 | 0.331 → 0.508 | 33.07% → 50.84% |
| nib-3 | 0.520 → 0.599 | 52.04% → 59.92% |
| nib-4 | 0.611 → 0.720 | 61.12% → 72% |

同一时刻只有一段在动，窗口之间墨迹量不变 —— 那些空档就是提笔。
重心一路 (58.7,56.3) → (99,59.5) → (87.7,95.3) → (101.2,116.5)，
先沿上排向右、再落到中排、最后到底部长尾，与笔顺一致。

settle 在 t=0.760 淡入，墨迹 4541 → 4599px，补了 58px（1.26%，
对应他们注释里的「~1.5%」）。t=0.975 墨迹归零且 dashoffset 已复位，
确认遮罩是趁不可见时回卷的。

静止态（动画关掉）逐像素比对「带遮罩」与「去掉遮罩」两次光栅化，
浅色 / 暗色 / 侧栏三处均 `onlyPlain: 0`（没有永远不显影的墨迹）、
`onlyMasked: 0`（遮罩不溢出字形），`currentColor` 分别解析成
`#404040` 与 `#e5e5e5`。

### 加一个主题包

1. 复制 `packs/default.js`（字段最全，适合当模板），改 `id` / `name` 和配色
2. 在 `theme/index.js` 的 `packs` 数组里 import 进来 —— 放第一位即成为默认
3. 变量表达不了的东西（圆角、滚动条尺寸、去阴影）另附一份 CSS，
   给包加 `className`，在 `theme/index.js` 里静态 import 那个 CSS

只要 `vars` 的字段覆盖到 `default.js` 的同名项，切过去就不会留空。

### 明暗与主题是两个维度

header 的日月按钮只切 `dark`，设置页的选择器只切 `themeId`，互不干扰 ——
每个包自带 light / dark 两套。两个入口都走 `uiStore` 的 `setDark` / `setTheme`，
它们再调 `applyTheme`。原有的 View Transition 径向切换保持不变。

### 首屏预涂色

`applyTheme` 每次会把解析好的变量写进 `localStorage` 的 `theme-vars`，
`index.html` 顶部的内联脚本在 bundle 加载前读它并刷上，避免首屏闪白/闪黑。
加新包不用管这块，机制是通用的。

### 遗留的硬编码

这些原本写死的颜色已经提成主题包变量：

| 位置 | 原值 | 现在 |
|---|---|---|
| 登录页天空/云 | `linear-gradient(#2980b9, #6dd5fa, #fff)` 等 | `--login-sky` / `--login-cloud*`，形态另由 `login.art` 决定 |
| 表单面板底色 | `rgba(255,255,255,loginOpacity)` | 走玻璃时取 `login.panelBg`，否则仍按 `loginOpacity` |
| header 写信按钮 | `linear-gradient(135deg, #1890ff, #3a80dd)` | `--writer-background` / `--writer-text-color` |
| 注册码页 header 内阴影 | `rgba(100,121,143,.12)` | `--header-actions-border`（其余五处早就在用） |
| 分析页图表系列色 | `['#3CB2FF', '#13DEB9', …]` | `chart.series` / `chart.accent` |
| 首屏加载进度条 | `#409EFF` | `var(--el-color-primary, #8c8c8c)`，轨道用中性灰 |
| 设置页改名链接、GitHub/版本图标 | `#4dabff` / `#1890ff` | `var(--el-color-primary)` |

登录页那片天空原本还有个 bug：切暗色它不跟着变，永远是亮蓝。接入主题包时顺带补上了暗色段。

剩下这些是**语义色**，故意不接入主题包：它们靠色相传达信息
（成功/失败/警告），去饱和会损失可读性。element-plus 自己的
success/warning/danger 也是彩色的，这是一致的：

- 邮件列表的状态图标色（`#51C76B` 已读/已发、`#F56C6C` 退信、`#FBBD08` 延迟）
- 登录页 / 账号页的机器人校验失败提示（`#F56C6C`）

## 九、关键文件索引

### 参照源（`D:\dev\antfu-co1dsand`）

| 文件 | 内容 |
|---|---|
| `unocss.config.ts` | shortcuts、字体、图标 preset |
| `src/styles/main.css` | 页面变量、滚动条、slide-enter、View Transition、浮层覆写 |
| `src/styles/markdown.css` | `--fg-*` 四档前景色、链接、TOC、magic-link |
| `src/styles/prose.css` | 排版规格 |
| `index.html` | 首屏防闪烁脚本、`theme-color`、body 字体类 |
| `src/logics/index.ts` | `toggleDark` + View Transition 实现 |
| `src/components/NavBar.vue` | 导航 opacity 模式、回顶按钮 |
| `src/components/ListPosts.vue` | 级联入场、装饰大字、元信息层级 |
| `src/components/ListProjects.vue` | 卡片 hover 模式 |

### 本项目（`mail-vue/`）

主题包机制涉及的文件，改动原因见第八节。

| 文件 | 角色 |
|---|---|
| `src/theme/index.js` | 引擎。`applyTheme` / `initTheme` / `getPackList` / `hasPack` |
| `src/theme/packs/default.js` | 经典蓝包，逐值照搬改造前配色（非默认） |
| `src/theme/packs/antfu.js` | 极简包，**全局默认**（`packs` 数组第一项） |
| `src/theme/packs/antfu.css` | 极简包的附加样式，`html.theme-antfu` 作用域 |
| `src/store/ui.js` | `themeId` 状态、`setTheme` / `setDark`、`themeMode` getter、`afterHydrate` 自愈 |
| `src/main.js` | `initTheme()`，必须在 `app.mount` 前、`init()` 网络请求前 |
| `index.html` | 预涂色脚本读 `theme-vars`；遮罩底色改为 `var(--el-bg-color, …)`；首屏 loading 的签名由生成脚本注入标记区，勿手改 |
| `src/style.css` | 颜色变量已迁出，只留兜底 `:root`（须与默认包浅色段一致）与结构性样式 |
| `src/layout/header/index.vue` | 日月按钮改走 `uiStore.setDark`，View Transition 不变 |
| `src/layout/aside/index.vue` | 写死的白字/蓝渐变提成 `--aside-*` 变量 |
| `src/views/setting/index.vue` | 主题选择器 |
| `src/components/art-plum/index.vue` | 梅枝画布，移植自参照源 `ArtPlum.vue`，笔色从包的 `login` 段取 |
| `src/components/logo/index.vue` | 动态 logo，整份取自参照源 `Logo.vue`（五段笔顺遮罩 + settle 补齐 + 13s 周期），本地化三处，尺寸走 `size` prop |
| `scripts/gen-loading-logo.cjs` | 从 logo 组件生成首屏 loading 的内联 SVG（`pnpm gen:logo` / `check:logo`） |
| `src/views/login/index.vue` | 背景形态按 `login.art` 二选一；面板底色按 `login.glass` 决定走玻璃还是 `loginOpacity` |
| `src/layout/aside/index.vue` | 左上角 logo（替换掉原来的信封图标） |
| `src/components/tiny-editor/index.vue` | skin / content_css 从包的 `editor` 段取，`themeId` 变化时重建 |
| `src/views/analysis/index.vue` | 图表配色从包的 `chart` 段取，主题指纹变化时重绘 |

