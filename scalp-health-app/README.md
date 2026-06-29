# 头皮健康管理APP
## 基于产品服务系统的头皮检测仪配套应用

> 本项目基于毕业论文《基于深度学习的头皮检测仪服务系统设计》实现，
> 运用**产品服务系统（PSS）理论**和**助推理论（Nudge Theory）**指导UI/UX设计。

---

## 📱 功能模块

| Tab | 功能 | 对应论文章节 |
|-----|------|------------|
| 首页 | 健康仪表板、趋势图、AI建议 | 第5章 5.2.1 |
| 检测 | 检测前→中→后三阶段流程 | 第4章 4.2 助推策略 |
| 报告 | 各指标可视化、历史记录 | 第5章 5.3 |
| 护理 | 个性化方案、专家咨询 | 第4章 4.2.3 |
| 我的 | 用户画像、成就系统 | 第5章 5.1.2 |

---

## 🧠 助推理论（NUDGES）在UI中的体现

| 原则 | 英文 | 实现位置 |
|------|------|---------|
| **N** - 动机 | iNcentives | 首页连续打卡天数、检测前社会证明 |
| **U** - 理解权衡 | Understanding mappings | 报告可视化进度条、损失厌恶提示 |
| **D** - 默认选项 | Defaults | 自动设置7天检测提醒、默认检测流程 |
| **G** - 反馈 | Give feedback | 检测中即时质量反馈、完成庆祝动画 |
| **E** - 预计错误 | Expect error | 检测前准备提示、步骤小贴士 |
| **S** - 结构化选择 | Structure complex choices | 分阶段检测步骤、分类行动建议 |

---

## 🚀 快速启动

```bash
# 进入项目目录
cd scalp-health-app

# 安装依赖
npm install

# 启动开发服务器
npx expo start

# 在手机上扫码（需安装 Expo Go App）
# 或按 i 启动 iOS 模拟器 / a 启动 Android 模拟器
```

---

## 🎨 设计规范

- **主色**：`#3D7D62`（自然清新绿，体现健康主题）
- **强调色**：`#F4845F`（活力橙，用于CTA按钮）
- **背景**：`#F7FAFA`（浅灰白，家居化视觉）
- **圆角**：`16px`（柔和曲线，降低医疗器械冰冷感）

---

## 📁 项目结构

```
scalp-health-app/
├── app/
│   ├── _layout.tsx          # 根路由
│   └── (tabs)/
│       ├── _layout.tsx      # Tab导航
│       ├── index.tsx        # 首页Dashboard
│       ├── detect.tsx       # 检测流程（核心）
│       ├── reports.tsx      # 检测报告
│       ├── care.tsx         # 护理方案
│       └── profile.tsx      # 我的
├── constants/
│   ├── theme.ts             # 设计主题系统
│   └── mockData.ts          # Mock数据层
└── package.json
```

---

## 📚 技术栈

- **React Native + Expo Router** - 跨平台移动端
- **TypeScript** - 类型安全
- **expo-linear-gradient** - 渐变效果
- **@expo/vector-icons** - 图标库（Ionicons）
- **react-native-safe-area-context** - 安全区域适配
