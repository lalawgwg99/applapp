# Appliance Service Platform (Install OS)

台灣家電銷售 + 外送安裝營運平台（Monorepo）。
目前聚焦冷氣、冰箱、洗衣機、電視四大品類，涵蓋前台下單/追蹤與後台案件營運管理。

## 1) Repository 結構

```text
apps/
  web/      # 消費者前台（Next.js, port 3000）
  admin/    # 後台營運台（Next.js, port 3001）
packages/
  db/       # Prisma schema + client
  types/    # 共用型別
docs/       # PRD / IA / Schema / Migration 文件
```

## 2) 已完成內容（v1）

- 需求文件：
  - `docs/prd-v1.md`
  - `docs/database-schema-api-v1.md`
  - `docs/mvp-ia-v1.md`
  - `docs/migration-strategy-v1.md`
- 資料層：
  - Prisma schema（Install OS v1）與 seed
  - 共用 DB package：`@repo/db`
- API 層：
  - Web API（service requests、quote、booking、track）
  - Admin API（status、quote、assign）
  - 已統一基本 response 格式與 zod 驗證流程
- 前台 UI：
  - 設計系統（token + reusable classes）
  - 主要頁面高保真實作：首頁、服務列表、服務詳情、建立需求、報價確認、排程、訂單追蹤
- 後台 UI：
  - 設計系統（sidebar/panel/table/button/input/status）
  - 主要頁面高保真實作：Dashboard、案件列表、案件詳情、案件操作區
  - 其餘導航頁先以同語言 placeholder 收斂資訊架構（Technicians/Customers/After-sales/CMS/Reports）

## 3) 技術棧

- Monorepo: Turborepo + pnpm workspace
- Frontend: Next.js 14 (App Router), React 18, TypeScript
- UI: Tailwind CSS + lucide-react
- Forms/Validation: react-hook-form + zod
- DB/ORM: Prisma + PostgreSQL（可替換）

## 4) 本機啟動

### Prerequisites

- Node.js 20+
- pnpm 10+
- 可用的資料庫連線（`DATABASE_URL`）

### Install

```bash
pnpm install
```

### Env

以 `.env.example` 為模板建立 `.env`，至少設定：

```env
DATABASE_URL=postgresql://...
```

### Prisma

```bash
pnpm db:generate
pnpm db:push
# 或開發遷移
pnpm db:migrate
```

### Run apps

```bash
pnpm dev
```

- Web: http://localhost:3000
- Admin: http://localhost:3001

## 5) 常用指令

```bash
pnpm dev
pnpm build
pnpm lint
pnpm db:generate
pnpm db:push
pnpm db:migrate
pnpm db:studio
```

## 6) 路由概覽（核心）

### Web

- `/`
- `/services`
- `/services/[slug]`
- `/service-requests/new`
- `/service-requests/[requestNo]/quote`
- `/service-requests/[requestNo]/schedule`
- `/orders/track`

### Admin

- `/`
- `/orders`
- `/orders/[id]`
- `/technicians`
- `/customers`
- `/after-sales`
- `/cms`
- `/reports`

## 7) 目前已知事項

- `next build` 時仍可能看到 Prisma Query Engine（darwin-arm64）警告訊息，但目前不阻斷編譯輸出。
- 若部署到 CI/CD 或容器環境，建議先固定 Prisma engine bundling 流程（避免環境差異）。

## 8) 下一步（我會接著完成）

1. 後台五個 placeholder 模組落地成可操作頁（技師、會員、售後、CMS、報表）。
2. 補 E2E / API smoke tests，先覆蓋「建立案件 -> 報價 -> 排程 -> 派工 -> 追蹤」主流程。
3. 收斂 Prisma build/runtime（engine）設定，確保本機/CI/部署一致。
4. 補部署文件（環境變數、Migration 策略、上版流程）。

## 9) 授權

目前未設定開源授權；如需開源請補上 `LICENSE`。
