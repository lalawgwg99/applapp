# Prisma Migration Strategy v1

## 1. 目標

把現有 `Order` 型資料模型切換到 `ServiceRequest` 為核心的 Install OS v1 模型，並讓 Web/Admin 可在同一版本上運行。

## 2. 前提

- 目前資料庫若仍為開發或 PoC 階段，可接受破壞式遷移。
- 若已有正式資料，需走雙寫與分批回填策略，不可直接 drop 舊表。

## 3. 版本策略

- `schema.prisma` 已切換為 v1。
- 舊模型 `User/Order/ServiceType` 不再保留於正式 schema。
- `install-os-v1.prisma` 保留作為設計快照，可在需求大改時對照。

## 4. 遷移步驟

### 4.1 開發環境（可重建 DB）

1. 設定 `DATABASE_URL` 指向開發資料庫。
2. 執行 `pnpm db:migrate` 建立新 migration。
3. 執行 `pnpm db:generate` 產生 Prisma Client。
4. 執行 `pnpm --filter @repo/db prisma db seed` 匯入基礎資料。
5. 啟動 `apps/web` 與 `apps/admin` 驗證新流程。

### 4.2 已有資料環境（需保留資料）

1. 新增 v1 資料表，不先移除舊表。
2. 建立一次性轉換腳本：
   - `User -> Customer`
   - `Order -> ServiceRequest + ServiceRequestItem`
   - `Quote -> Quote + QuoteLineItem`
   - `Assignment -> WorkOrder + WorkAssignment`
3. 驗證轉換數量與抽樣資料正確性。
4. 應用層切到新 API 後，觀察至少 7 天。
5. 移除舊讀寫路徑，再清理舊表。

## 5. 風險控管

- 所有狀態欄位映射必須有 fallback，避免舊狀態無對應造成資料中斷。
- `Attachment` 多關聯結構需限制每筆只掛一個 owner，避免資料污染。
- `CapacitySlot` 已加唯一鍵，重跑 seed 不會重複插入同時段。

## 6. 回滾策略

- 若同版發現重大問題：
  1. 停止新寫入。
  2. 切回舊 API（若仍保留）。
  3. 還原到遷移前 snapshot。
- 若已完成舊表清理，需依備份還原整庫，不建議在無備份情況下執行清理。

