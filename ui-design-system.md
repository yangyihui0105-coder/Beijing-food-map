# Eva's Beijing Food Map — UI 设计系统规范

> 一份完整的 UI 指令文档，可直接用于在其他项目中复刻此设计风格。

\---

## 1\. 设计哲学

**定位**：个人化的城市美食地图，不是商业点评平台。整体感觉像一本精致的生活方式杂志 / 个人美食手账。

**关键词**：温暖、清新、淡雅、编辑感、女性化但克制、生活方式产品

**参考方向**（不直接复制）：Airbnb 的温暖感、Apple Maps 的简洁感、Notion 的排版感、小红书生活方式页面的精致感

\---

## 2\. 色彩系统

### 2.1 核心色板（HSL 格式）

|Token|HSL 值|用途|
|-|-|-|
|`--background`|`36 33% 97%`|页面背景，奶油白|
|`--foreground`|`30 10% 20%`|主文字色|
|`--card`|`36 30% 98%`|卡片背景|
|`--primary`|`40 55% 58%`|主色调，温暖金黄|
|`--primary-foreground`|`42 40% 97%`|主色上的文字|
|`--secondary`|`42 25% 92%`|次要背景，浅燕麦色|
|`--secondary-foreground`|`38 12% 30%`|次要区域文字|
|`--muted`|`40 18% 93%`|弱化背景|
|`--muted-foreground`|`38 8% 55%`|弱化文字|
|`--accent`|`42 35% 88%`|强调背景|
|`--accent-foreground`|`40 40% 35%`|强调文字|
|`--destructive`|`0 60% 55%`|危险/删除|
|`--border`|`40 18% 88%`|边框|
|`--ring`|`40 55% 58%`|聚焦环|

### 2.2 自定义暖色 Token

|Token|HSL 值|用途|
|-|-|-|
|`--warm-cream`|`45 40% 96%`|奶油底色|
|`--warm-oatmeal`|`42 25% 91%`|燕麦灰|
|`--warm-blush`|`42 35% 90%`|暖腮红|
|`--warm-taupe`|`38 12% 65%`|灰褐|
|`--warm-rose`|`40 50% 65%`|暖金玫瑰（最高评分色）|
|`--warm-gold`|`42 60% 68%`|金色（高评分色）|
|`--warm-sage`|`80 18% 75%`|鼠尾草绿（已打卡标记）|

### 2.3 阴影系统

```css
--shadow-soft: 0 2px 12px -2px hsl(40 18% 50% / 0.08);
--shadow-card: 0 4px 20px -4px hsl(30 15% 50% / 0.1);
--shadow-elevated: 0 8px 30px -6px hsl(30 15% 50% / 0.15);
```

### 2.4 暗色模式

暗色模式同样使用暖色调，而非纯黑：

|Token|暗色 HSL 值|
|-|-|
|`--background`|`30 10% 8%`|
|`--foreground`|`36 33% 90%`|
|`--card`|`30 10% 10%`|
|`--secondary`|`38 10% 15%`|
|`--border`|`38 10% 18%`|

\---

## 3\. 字体系统

```css
--font-display: 'Playfair Display', serif;     /\* 英文标题 \*/
--font-body: 'Inter', 'Noto Sans SC', sans-serif; /\* 正文 \*/
--font-chinese: 'Noto Sans SC', sans-serif;       /\* 中文 \*/
```

**Google Fonts 导入：**

```
https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700\&family=Noto+Sans+SC:wght@300;400;500;600;700\&family=Inter:wght@300;400;500;600\&display=swap
```

**使用规则：**

* `h1, h2, h3, h4` → `font-display`（Playfair Display）
* 正文、UI 元素 → `font-body`（Inter + Noto Sans SC）
* 中文内容 → `font-chinese`（Noto Sans SC）

\---

## 4\. 圆角与间距

```css
--radius: 0.75rem;  /\* 12px \*/
```

|等级|值|用途|
|-|-|-|
|`rounded-lg`|`0.75rem`|默认圆角|
|`rounded-xl`|继承|输入框、卡片|
|`rounded-2xl`|继承|弹出卡片|
|`rounded-full`|完全圆|按钮胶囊、标签、搜索框|

**间距节奏**：大量使用 `gap-1.5`, `gap-2`, `p-3.5`, `p-4`, `px-6` 等半点位值，制造精致的呼吸感。

\---

## 6\. 组件规范

### 6.1 TopBar

```
高度：h-14 (56px)
背景：bg-card/80 backdrop-blur-sm
边框：border-b border-border/60
z-index：z-50

左侧：
  - Logo 图标容器：w-8 h-8 rounded-lg bg-primary/10
  - 图标：MapPin w-4 h-4 text-primary
  - 英文标题：text-sm font-display font-semibold
  - 中文副标题：text-\[10px] font-chinese text-muted-foreground

中间：
  - 搜索框容器：max-w-md
  - 搜索框：h-9 rounded-full bg-secondary/60 border border-border/50
  - placeholder：font-chinese text-muted-foreground/60
  - focus 态：ring-2 ring-primary/20 border-primary/30

右侧：
  - 已打卡统计：text-xs font-chinese
  - 绿点指示器：w-1.5 h-1.5 rounded-full bg-warm-sage
```

### 6.2 评分筛选 Chips

```
容器：flex flex-wrap gap-1.5
每个 chip：
  - 高度：h-7
  - 内边距：px-3
  - 圆角：rounded-full
  - 字体：text-xs font-chinese font-medium

  默认态：bg-secondary/70 text-secondary-foreground
  hover：bg-secondary
  激活态：bg-primary text-primary-foreground shadow-soft
  
  动画：framer-motion whileHover scale(1.03) whileTap scale(0.97)
```

**评分标签映射：**

|分数|标签|
|-|-|
|5.0|夯|
|4.5|顶级|
|4.0|人上人|
|3.5|NPC|
|3.0|拉完了|

## 7\. 交互规范

### 7.1 通用动画

|交互|效果|
|-|-|
|按钮 hover|`whileHover: { scale: 1.03 }`|
|按钮点击|`whileTap: { scale: 0.97 }`|
|卡片 hover|`whileHover: { y: -1 }`|
|弹出层进入|`opacity 0→1, y 12→0, scale 0.96→1, 0.2s ease-out`|
|抽屉进入|`x: 100% → 0, spring(damping:30, stiffness:300)`|
|地图飞行|`flyTo(coords, zoom:14, duration:0.8)`|

### 7.2 状态反馈

* **选中态**：背景加深 + 边框显现 + 阴影升级
* **Hover 态**：微位移 + 背景轻微变化
* **Focus 态**：`ring-2 ring-primary/20`（不刺眼的聚焦指示）
* **禁用态**：`opacity-50`

\---

## 8\. 地图配置

```
底图：CartoDB Positron (light\_all)
URL: https://{s}.basemaps.cartocdn.com/light\_all/{z}/{x}/{y}{r}.png
中心：\[39.9342, 116.4074]（北京）
默认缩放：12
选中缩放：14

Leaflet 样式覆盖：
  - 容器背景：hsl(36 33% 97%)
  - 缩放控件：无边框, shadow-card, rounded-lg, 按钮 32x32
  - 隐藏版权信息
```

\---

## 9\. 自定义滚动条

```css
width: 4px
track: transparent
thumb: hsl(30 15% 82%), rounded 10px
thumb:hover: hsl(30 15% 72%)
```

\---

## 12\. 设计原则总结

1. **温暖而非冰冷**：所有灰色都带有暖色调（偏黄/褐），绝不使用纯灰
2. **精致而非沉重**：边框用 `/50` `/40` 透明度，阴影温和扩散
3. **编辑感**：衬线标题 + 无衬线正文的搭配制造杂志感
4. **呼吸感**：大量留白，组件之间保持舒适的间距
5. **克制的动效**：微交互用 framer-motion，但幅度小、时长短
6. **一致的圆润**：从按钮到卡片到搜索框，统一使用大圆角
7. **语义化色彩**：每种颜色都有明确的语义用途，不随意使用

