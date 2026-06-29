# ScalpCare 头皮检测仪 APP

> 由高保真设计稿升级而来的可使用 APP，基于 **Capacitor** 同时支持：
>
> - 浏览器（PWA，可安装到桌面 / 手机主屏）
> - iOS 原生 APP（通过 Xcode 打包）
> - Android 原生 APP（通过 Android Studio 打包）
>
> 蓝牙、相机、本地存储、分享、Toast、状态栏 等能力会自动按 **Capacitor 原生 → Web 标准 API → Mock** 的顺序回退。

## 0. 目录结构

```
scalpcare-app/
├── package.json
├── capacitor.config.json
├── README.md
└── www/                       # Capacitor webDir（也是 PWA 根目录）
    ├── index.html
    ├── styles.css
    ├── platform.js            # 跨平台能力抽象层
    ├── app.js                 # 16 个页面 / 路由 / 报告生成逻辑
    ├── sw.js                  # Service Worker
    ├── manifest.webmanifest   # PWA manifest
    └── icons/
        ├── icon-192.svg
        └── icon-512.svg
```

## 1. 浏览器中直接运行（最快上手）

无需 npm，直接双击 `www/index.html` 即可。

或在项目根目录运行：

```bash
cd scalpcare-app
npx http-server www -p 5173 -c-1 -o
```

浏览器访问 `http://localhost:5173`，即可使用 16 个页面 + 报告生成 + Web Bluetooth（Chrome/Edge）+ getUserMedia 真实相机。在桌面 Chrome 地址栏右侧会出现"安装"按钮，可作为 PWA 安装。

## 2. 打包为原生 iOS / Android APP

> 需要本地安装 Node 18+。iOS 还需要 macOS + Xcode；Android 需要 Android Studio + JDK 17。

### 2.1 安装依赖

```bash
cd scalpcare-app
npm install
```

### 2.2 初始化 Capacitor 工程

```bash
npx cap init ScalpCare com.scalpcare.app --web-dir=www
# 已经写好 capacitor.config.json，可直接执行 sync
```

### 2.3 添加平台

```bash
npx cap add ios       # 仅 macOS 可用
npx cap add android
```

### 2.4 同步 web 资源到原生工程

每次修改 `www/` 中的内容后执行：

```bash
npx cap sync
```

### 2.5 打开原生 IDE 进行真机调试 / 打包

```bash
npx cap open ios       # 打开 Xcode，Run 到真机或模拟器
npx cap open android   # 打开 Android Studio，Run 到真机或模拟器
```

在 IDE 中可直接生成签名包（`.ipa` / `.apk` / `.aab`）。

### 2.6 原生权限配置（重要）

- **iOS**：`ios/App/App/Info.plist` 增加：
  - `NSBluetoothAlwaysUsageDescription`：`用于连接头皮检测仪`
  - `NSCameraUsageDescription`：`用于头皮图像采集`
  - `NSPhotoLibraryAddUsageDescription`：`用于保存头皮检测报告图片`

- **Android**：`android/app/src/main/AndroidManifest.xml` 增加：
  - `<uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation"/>`
  - `<uses-permission android:name="android.permission.BLUETOOTH_CONNECT"/>`
  - `<uses-permission android:name="android.permission.CAMERA"/>`
  - `<uses-feature android:name="android.hardware.bluetooth_le" android:required="true"/>`

## 3. 设备能力优先级

| 能力 | 原生（Capacitor） | Web 浏览器 | 回退 |
| --- | --- | --- | --- |
| 蓝牙搜索 / 连接 | `@capacitor-community/bluetooth-le` | `navigator.bluetooth`（Chrome/Edge） | Mock 三台设备，含信号弱失败演示 |
| 相机拍摄 | `@capacitor/camera` | `navigator.mediaDevices.getUserMedia` | Canvas 生成头皮 Mock 图 |
| 图像清晰度 | Canvas + Laplacian 方差 | 同左 | 阈值控制，过低弹出"图像不清晰" |
| 报告生成 | 基于图像亮度/斑点密度/暖度的本地推理 | 同左 | 同左 |
| 本地存储 | `@capacitor/preferences` | `localStorage` | 同左 |
| 分享 | `@capacitor/share` | `navigator.share` | `navigator.clipboard` 兜底 |
| Toast | `@capacitor/toast` | DOM Toast | DOM Toast |

## 4. 核心页面 / 流程

`splash → permission → connect → home → camera → analyzing → report → history → settings → faq → feedback`

涵盖：

- 启动页 / 权限申请
- 蓝牙搜索（真实 / Mock）+ 连接 + 失败弹窗 + 信号强度展示
- 已连接 / 未连接两态首页
- 拍摄 + 真实相机抓帧 + 清晰度评估 + 异常弹窗
- 报告生成进度环 + 基于图像特征的指标推理
- 报告详情 + 评分环 + 健康建议 + 分享 + 保存
- 历史报告 + 筛选 + 删除确认
- 设置 + 断开连接 + 清除本地数据
- 帮助中心 / 反馈建议表单

## 5. 后续可扩展

- 接入真实头皮分析 API（用 `fetch` 替换 `genReport` 中的本地推理）
- 接入推送（`@capacitor/push-notifications`）做检测提醒
- 接入设备 OTA 升级、用户登录
- 多语言、深色模式
