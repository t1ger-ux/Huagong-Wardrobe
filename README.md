# Outfit Studio · 穿搭工作室

一款虚拟穿搭搭配 Web App:浏览穿搭灵感、在交互式画布上自由组合服装单品,并用浏览器端 AI 一键抠图(去背景)。移动端优先设计,桌面端模拟手机外壳预览。

> 基于功能需求从零搭建,技术栈与原 Expo 方案不同(改为 Web),功能模块一一对应。

## ✨ 功能模块(对应需求)

| 模块 | 说明 |
|------|------|
| **穿搭灵感浏览(首页)** | 双列瀑布流,卡片含封面 / 风格名 / 简介 / 标签,顶部按风格筛选 |
| **穿搭详情** | 大图封面 + 风格标签 + 逐件展示单品(缩略图 / 名称 / 品类 / 品牌 / 颜色色块);"去搭配室试搭"一键把整套加入画布 |
| **虚拟搭配室(核心)** | Konva 画布 + 网格背景;拖拽移动 / +−缩放(0.3~3.0x)/ 左右旋转(15°)/ 点选金色高亮 / 点空白取消 / 删除 / 清空 / 显示数量 |
| **服装导入(三种)** | 相册选择 · 拍照(移动端 capture / 桌面 getUserMedia)· 网络 URL(预览确认),入库后自动加入画布 |
| **AI 智能抠图** | `@imgly/background-removal` 浏览器本地推理(不上传云端);选中单品 → 剪刀 → 加载动画 → 替换为透明 PNG;首次自动下载约 80MB 模型并缓存,之后离线运行 |
| **我的(个人中心)** | "即将上线"占位,预留衣橱管理 / 收藏 / 设置入口 |

## 🛠 技术栈

- **React 18 + Vite 5 + TypeScript**
- **Tailwind CSS**(移动端优先,桌面端手机壳)
- **react-konva**(画布交互:拖拽/缩放/旋转)
- **Zustand**(状态管理:衣橱数据 `wardrobeStore` 与画布状态 `studioStore` 分离)
- **React Router DOM v6**(路由)
- **@imgly/background-removal**(浏览器端 AI 抠图)
- **lucide-react**(图标)
- 内置示例图用 **SVG 矢量剪影**(自包含、可离线,无需网络图片)

## 🚀 快速开始

> ⚠️ **重要**:本机环境 `NODE_ENV` 被设为 `production`,会跳过开发依赖。安装/运行前请先临时设为 development(下方命令已包含)。

```bash
# 1. 安装依赖(务必带 NODE_ENV=development)
# Windows CMD:
set "NODE_ENV=development" && npm install

# 2. 启动开发服务器
set "NODE_ENV=development" && npm run dev
# 浏览器打开 http://localhost:5173/

# 3. 生产构建
set "NODE_ENV=development" && npm run build

# 4. 预览构建产物
npm run preview
```

## 📁 目录结构

```
src/
├── main.tsx                # 入口 + Router
├── App.tsx                 # 布局 + 路由 + 底部导航
├── index.css               # Tailwind + 全局样式(手机壳/瀑布流/动画)
├── types/index.ts          # 类型定义(品类/标签/单品/穿搭/画布项)
├── data/
│   ├── svgShapes.ts        # SVG 服装剪影生成器
│   └── sampleData.ts       # 20 件单品 + 6 套穿搭
├── store/
│   ├── wardrobeStore.ts    # 衣橱单品库(含导入)
│   └── studioStore.ts      # 画布状态(放置/选中/操作)
├── pages/
│   ├── HomePage.tsx        # 灵感瀑布流
│   ├── DetailPage.tsx      # 穿搭详情
│   ├── StudioPage.tsx      # 虚拟搭配室
│   └── ProfilePage.tsx     # 我的
├── components/
│   ├── layout/BottomNav.tsx
│   ├── home/{StyleCard}.tsx
│   ├── detail/{ItemRow}.tsx
│   ├── studio/{CanvasItemImage,ItemToolbar,WardrobeDrawer,ImportPanel}.tsx
│   └── common/{Tag,Loading}.tsx
└── utils/
    ├── imageImport.ts          # 三种导入 + loadImageSize
    └── backgroundRemoval.ts    # AI 抠图封装
```

## 📦 内置示例数据

- **20 件单品**:UNIQLO / NIKE / MUJI / ZARA / Champion / Vans / Aritzia,覆盖上装、下装、鞋履、外套、连衣裙、配饰 6 大品类
- **6 套穿搭**:日系简约通勤、街头潮流混搭、韩系温柔约会、复古艺术范、极简轻奢风、运动休闲风

## 🔍 操作说明

- **首页**:点击卡片进详情;顶部标签按风格筛选
- **详情**:点"去搭配室试搭"可把整套穿搭自动摆放到画布
- **搭配室**:
  - 「从衣橱添加」→ 选单品加入画布(按品类筛选)
  - 「导入」→ 相册 / 拍照 / 链接 三种方式新增单品
  - 点击单品选中(金色边框)→ 底部工具栏:缩小/放大、左旋/右旋、抠图(剪刀)、删除
  - 拖动可移动;点空白取消选中;顶部"清空"清空画布
- **AI 抠图**:首次使用会下载约 80MB 模型(浏览器缓存),之后完全离线运行,隐私安全

## 📝 备注

- 项目使用相对路径导入(已验证在当前 Windows + 中文路径环境下构建通过)。
- `vite.config.ts` 中仍保留了 `@` alias 配置,`tsconfig.json` 的 `paths` 也保留,供 IDE 智能提示;源码统一使用相对路径以保证构建稳定。
