# AI 学习记录网站系统

个人使用的学习记录、目标管理、复盘与 AI 能力预留系统。当前 MVP 使用 Next.js App Router、TypeScript、Tailwind CSS、Prisma 和 PostgreSQL。

## 技术栈

- Next.js + React + TypeScript
- Tailwind CSS
- Next.js Route Handlers
- PostgreSQL via Docker Compose
- Prisma ORM
- Recharts
- Anthropic API 接入，保留 OpenAI 可选

## 本地启动

### 1. 安装依赖

```bash
npm install
```

### 2. 准备环境变量

```bash
cp .env.example .env
```

Windows PowerShell 可使用：

```powershell
Copy-Item .env.example .env
```

默认开发数据库连接：

```env
DATABASE_URL="postgresql://ai_study_user:ai_study_password@localhost:5432/ai_study_record?schema=public"
AI_PROVIDER="anthropic"
ANTHROPIC_API_KEY=""
ANTHROPIC_MODEL="claude-sonnet-4-20250514"
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4.1-mini"
```

### 3. 启动 PostgreSQL

请先确保 Docker Desktop 已启动，然后执行：

```bash
npm run db:up
```

等容器健康后继续下一步。

### 4. 初始化数据库

```bash
npm run prisma:migrate -- --name init
npm run db:seed
```

seed 会创建默认单用户、学习分类、标签和一个示例学习目标。

### 5. 启动开发服务

```bash
npm run dev
```

访问：

```text
http://localhost:3000
```

## 常用命令

```bash
npm run db:up              # 启动 PostgreSQL
npm run db:down            # 停止 PostgreSQL
npm run prisma:generate    # 生成 Prisma Client
npm run prisma:migrate     # 执行数据库迁移
npm run prisma:studio      # 打开 Prisma Studio
npm run db:seed            # 写入默认开发数据
npm run lint               # ESLint 检查
npx tsc --noEmit           # TypeScript 检查
```

## 当前已实现 MVP

- 仪表盘 `/dashboard`
- 学习记录列表 `/records`
- 新增学习记录 `/records/new`
- 学习记录详情 `/records/[id]`
- 编辑学习记录 `/records/[id]/edit`
- 学习目标 /goals，含任务拆解 CRUD
- 复盘中心 /reviews，支持手动日/周/月复盘 CRUD
- 设置页 `/settings`
- PostgreSQL Docker Compose 配置
- Prisma 核心数据模型
- 学习记录 CRUD API
- 学习目标创建 API
- 学习任务 CRUD API
- 复盘 CRUD API
- 知识卡片 CRUD API
- 全局搜索 API
- 数据分析 API
- 分类、标签 CRUD API
- 分类、标签、任务查询 API
- AI 总结接口占位 `/api/ai/summaries`
- 单条学习记录 AI 总结 `/api/ai/summarize-record`
- AI 周复盘草稿 `/api/ai/weekly-review`

## 当前说明

- 当前按单用户实现，所有核心表均已保留 `userId`，后续可接入正式认证。
- AI 已支持单条学习记录总结和周复盘草稿；默认使用 Anthropic，需要在 `.env` 配置 `AI_PROVIDER="anthropic"` 和 `ANTHROPIC_API_KEY` 后使用。
- Docker Desktop 未启动时，数据库 migration 和 seed 会失败；先启动 Docker Desktop 再执行数据库命令。











