# Coze UI 设计 Agent（璃design）

一个部署在 **扣子（Coze）** 平台上的 UI/UX 设计助手，面向独立开发者、产品经理、毕设学生与设计新人。  
特点：**不只给建议，还直接产出可用的设计产物**（配色色板、图标、组件代码、字体搭配、设计自检报告）。

## 文件结构

```
agent/
├── README.md                       # 本文件
├── 01-人设与回复逻辑.md             # 人设定义、System Prompt、回复流程
├── 02-插件清单.md                   # 5 个插件的作用与调用时机
└── plugins/
    ├── color_palette_generator.py  # 配色方案生成（HSL 色彩理论）
    ├── icon_search.py              # 图标搜索（Iconify API）
    ├── ui_component_generator.py   # UI 组件代码生成（HTML/Tailwind）
    ├── design_critique.py          # 设计自检 / 可用性评审
    └── font_pairing.py             # 字体搭配推荐
```

## 快速部署到 Coze

1. 进入 [扣子 · Coze](https://www.coze.cn) → 新建 Bot → 复制 `01-人设与回复逻辑.md` 的 **System Prompt** 到人设区。
2. 进入「插件 → 创建插件 → 云函数」，把 `plugins/` 下每个 `.py` 文件分别创建为一个云函数插件，**Python 3.9+**，按文件顶部注释填写入参/出参 schema。
3. 回到 Bot 配置，将 5 个插件全部添加到 Bot 的「技能 · 插件」区。
4. 在「预览与调试」中，依次用 `02-插件清单.md` 里的测试用例验证。
5. 点击「发布」，选择 Bot 商店 / 飞书 / 豆包 / API 任一渠道即可。

## 典型使用场景

- 学生毕设：`帮我给头皮检测 APP 设计一套柔和、医疗感的配色`
- 独立开发：`给我一个适合移动端的健康类 APP 底部 Tab Bar 组件`
- 设计评审：`这是我的登录页截图，帮我看看有什么问题`（搭配图像理解）
- 灵感探索：`我想做一款冥想 APP，给我推荐字体搭配 + 图标风格`
