# 瘦享AI - 智能减肥助手

> AI驱动的智能减肥助手，拍照识别食物热量，体脂率分析，个性化减肥建议

## 项目状态

🚧 **MVP 开发阶段** - Week 1 实现中

- ✅ 项目架构搭建
- ✅ Next.js 15 + React 19 基础设置
- ✅ Tailwind CSS v4 配置
- ✅ TypeScript 严格模式
- ✅ Claude API 集成
- ✅ 食物识别核心功能
- 🚧 UI/UX 优化
- ⏳ 测试框架
- ⏳ 用户资料系统
- ⏳ 历史记录功能
- ⏳ 体脂率分析

## 技术栈

### 前端

- **框架**: Next.js 15 (App Router) + React 19
- **样式**: Tailwind CSS v4
- **UI组件**: shadcn/ui (手动配置)
- **状态管理**: React Context + Hooks
- **表单**: React Hook Form + Zod
- **数据获取**: SWR

### 后端与AI

- **API**: Next.js API Routes
- **AI模型**: Claude 3.5 Sonnet (Anthropic)
- **图像处理**: Browser Image Compression
- **数据库**: IndexedDB (Dexie.js) - MVP阶段

### 开发工具

- **语言**: TypeScript 5.7
- **包管理**: pnpm 8.15
- **测试**: Vitest + Testing Library + Playwright
- **代码质量**: ESLint + Prettier

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- pnpm >= 8.0.0

### 安装依赖

```bash
# 在项目根目录
pnpm install
```

### 配置环境变量

创建 `.env.local` 文件：

```env
ANTHROPIC_API_KEY=your_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 启动开发服务器

```bash
pnpm dev
```

访问 http://localhost:3000

## 项目结构

```
apps/shouxiang-ai/
├── app/                      # Next.js 15 App Router
│   ├── api/                 # API Routes
│   │   └── food/
│   │       └── recognize/   # 食物识别接口
│   ├── scan/                # 扫描页面
│   ├── layout.tsx           # 根布局
│   ├── page.tsx             # 首页
│   └── globals.css          # 全局样式
├── components/              # React 组件
│   ├── ui/                 # shadcn/ui 基础组件
│   │   ├── button.tsx
│   │   └── card.tsx
│   └── food/               # 食物识别组件
│       ├── food-photo-upload.tsx
│       └── food-recognition-result.tsx
├── lib/                    # 工具函数
│   ├── ai/                 # AI 集成
│   │   ├── claude.ts       # Claude API 客户端
│   │   └── prompts.ts      # AI Prompts
│   ├── storage/            # 存储层
│   │   └── local-store.ts  # IndexedDB 封装
│   ├── calculations/       # 计算逻辑
│   │   └── nutrition.ts    # BMR/TDEE 计算
│   └── utils/              # 通用工具
│       └── index.ts
├── types/                  # TypeScript 类型
│   └── index.ts
├── public/                 # 静态资源
│   └── food-db/            # 食物数据库
│       └── chinese-foods.json
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

## 核心功能

### 1. 食物拍照识别 ✅

- 拍照或选择图片
- AI 自动识别食物种类
- 估算食物重量
- 计算热量和营养成分（蛋白质、碳水、脂肪）
- 显示识别置信度

**使用流程**：

1. 点击"食物识别"进入扫描页面
2. 选择"拍照"或"选择照片"
3. AI 识别食物（约3-5秒）
4. 查看识别结果和营养成分

### 2. 热量追踪 (开发中)

- 今日摄入统计
- 历史记录查询
- 目标进度跟踪

### 3. 体脂率分析 (开发中)

- 上传身体照片
- AI 估算体脂率
- 提供健身建议

### 4. 个人资料 (开发中)

- 基本信息（性别、年龄、身高、体重）
- BMR/TDEE 自动计算
- 减肥目标设定

## API 文档

### POST /api/food/recognize

识别食物并返回营养信息。

**请求体**：

```json
{
  "image": "base64_encoded_image_data"
}
```

**响应**：

```json
{
  "foodItems": [
    {
      "id": "uuid",
      "name": "白米饭",
      "category": "主食",
      "weight": 150,
      "calories": 174,
      "protein": 3.9,
      "carbs": 38.8,
      "fat": 0.4,
      "confidence": 0.95
    }
  ],
  "totalCalories": 174,
  "macros": {
    "protein": 3.9,
    "carbs": 38.8,
    "fat": 0.4
  },
  "warnings": []
}
```

**错误响应**：

```json
{
  "error": "ERROR_CODE",
  "message": "错误描述",
  "details": "详细信息"
}
```

## 数据模型

### UserProfile

```typescript
interface UserProfile {
  id: string;
  gender: "male" | "female";
  age: number;
  height: number; // cm
  weight: number; // kg
  goalWeight: number;
  bmr: number; // 基础代谢率
  tdee: number; // 每日总能量消耗
  dailyCalorieGoal: number;
}
```

### FoodEntry

```typescript
interface FoodEntry {
  id: string;
  userId: string;
  timestamp: string;
  imageUrl?: string;
  foodItems: FoodItem[];
  totalCalories: number;
  macros: { protein; carbs; fat };
}
```

## 开发指南

### 添加新的 UI 组件

1. 在 `components/ui/` 创建组件文件
2. 使用 Tailwind CSS v4 样式
3. 导出组件供其他地方使用

### 添加新的 API 端点

1. 在 `app/api/` 创建路由文件夹
2. 创建 `route.ts` 文件
3. 实现 GET/POST/PUT/DELETE 处理函数

### 运行测试

```bash
# 单元测试
pnpm test

# E2E 测试
pnpm test:e2e

# 类型检查
pnpm type-check

# 代码检查
pnpm lint
```

## 性能指标

- **FCP** (First Contentful Paint): < 1.5s
- **LCP** (Largest Contentful Paint): < 2s
- **API 响应时间**: < 3s (AI 调用)

## 部署

### Vercel (推荐)

```bash
# 连接到 Vercel
vercel

# 部署到生产环境
vercel --prod
```

### 环境变量

确保在 Vercel 中配置以下环境变量：

- `ANTHROPIC_API_KEY`
- `NEXT_PUBLIC_APP_URL`

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 许可证

MIT License

## 联系方式

- 项目地址: [GitHub](https://github.com/Candlend/ai_entrepreneur)
- 问题反馈: [Issues](https://github.com/Candlend/ai_entrepreneur/issues)

---

**开发团队**: AI Entrepreneur Team  
**最后更新**: 2026-06-13
