# 家電配裝平台資料庫 Schema + API 設計 v1

## 1. 結論

資料模型以「一筆服務案件 `ServiceRequest` 貫穿從購前預檢到完工售後」為中心，並把報價、排程、派工、變更單、回收與補助拆成獨立子模組。  
這樣可以先用單體系統落地 MVP，同時保留之後擴展到冰箱、洗衣機、電視與多通路的能力。

## 2. 設計原則

- 以案件為中心，不以單純電商訂單為中心。
- 每個會改變價格或責任歸屬的動作都保留版本與狀態。
- 能用結構化欄位表達的資訊，不先塞進 `Json`。
- 問卷題目與照片保留原始資料，方便人工覆核與日後模型訓練。
- 排程、派工、完工、回收、補助彼此解耦，但都掛在同一筆案件下。

## 3. 領域模型總覽

```mermaid
erDiagram
  PARTNER ||--o{ PARTNER_STORE : has
  PARTNER ||--o{ PRODUCT_SKU : sells
  CUSTOMER ||--o{ SERVICE_REQUEST : creates
  ADDRESS ||--o{ SERVICE_REQUEST : used_by
  PRODUCT_SKU ||--o{ SERVICE_REQUEST_ITEM : selected_in
  SERVICE_REQUEST ||--o{ SERVICE_REQUEST_ITEM : contains
  SERVICE_REQUEST ||--|| SITE_SURVEY : has
  SITE_SURVEY ||--o{ SURVEY_ANSWER : records
  SITE_SURVEY ||--o{ ATTACHMENT : uploads
  SERVICE_REQUEST ||--o{ RISK_ASSESSMENT : evaluated_by
  SERVICE_REQUEST ||--o{ QUOTE : has
  QUOTE ||--o{ QUOTE_LINE_ITEM : contains
  SERVICE_REQUEST ||--o{ WORK_ORDER : schedules
  TECHNICIAN ||--o{ WORK_ASSIGNMENT : receives
  WORK_ORDER ||--o{ WORK_ASSIGNMENT : uses
  WORK_ORDER ||--o{ CHANGE_ORDER : may_create
  WORK_ORDER ||--o{ COMPLETION_REPORT : ends_with
  SERVICE_REQUEST ||--o{ RECYCLE_CASE : tracks
  SERVICE_REQUEST ||--o{ SUBSIDY_CASE : tracks
  SERVICE_REQUEST ||--o{ AFTER_SALES_TICKET : follow_up
  ATTACHMENT }o--|| SERVICE_REQUEST : belongs_to
```

## 4. 主要實體

### 4.1 主檔 / 身分

| Entity | 說明 | MVP 必要 |
| --- | --- | --- |
| `Partner` | 合作通路、品牌或經銷商 | 是 |
| `PartnerStore` | 通路下的門市或銷售來源 | 否 |
| `StaffUser` | 後台使用者，含客服、營運、管理者 | 是 |
| `Customer` | 消費者 | 是 |
| `Technician` | 技師主檔與技能標籤 | 是 |
| `Address` | 安裝地址 | 是 |

### 4.2 商品 / 規則

| Entity | 說明 | MVP 必要 |
| --- | --- | --- |
| `ProductSku` | 家電商品主檔 | 是 |
| `ServiceRuleSet` | 品類與 SKU 對應的安裝規則版本 | 是 |
| `ServiceZone` | 可服務區域與偏遠區標記 | 是 |
| `CapacitySlot` | 服務區域的時段容量 | 是 |

### 4.3 案件 / 履約

| Entity | 說明 | MVP 必要 |
| --- | --- | --- |
| `ServiceRequest` | 從預檢到結案的核心案件 | 是 |
| `ServiceRequestItem` | 案件中的商品與服務項目 | 是 |
| `SiteSurvey` | 購前問卷與現場條件 | 是 |
| `SurveyAnswer` | 問卷答案 | 是 |
| `RiskAssessment` | 預檢結論與風險分類 | 是 |
| `Quote` | 報價版本 | 是 |
| `QuoteLineItem` | 報價明細 | 是 |
| `WorkOrder` | 實際配送安裝工單 | 是 |
| `WorkAssignment` | 技師派工與接單 | 是 |
| `ChangeOrder` | 現場追加或變更 | 是 |
| `CompletionReport` | 完工紀錄與簽收 | 是 |
| `RecycleCase` | 舊機回收處理 | 是 |
| `SubsidyCase` | 補助資料追蹤 | 是 |
| `AfterSalesTicket` | 售後問題 | 是 |
| `Attachment` | 問卷照片、完工照、發票等附件 | 是 |

## 5. 核心狀態機

### 5.1 `ServiceRequest.status`

- `DRAFT`
- `SUBMITTED`
- `UNDER_REVIEW`
- `NEEDS_MORE_INFO`
- `QUOTED`
- `QUOTE_ACCEPTED`
- `SCHEDULED`
- `DISPATCHED`
- `ON_SITE`
- `INSTALLED`
- `RECYCLE_IN_PROGRESS`
- `SUBSIDY_IN_PROGRESS`
- `COMPLETED`
- `AFTER_SALES`
- `CANCELLED`

### 5.2 `WorkOrder.status`

- `PENDING`
- `CONFIRMED`
- `EN_ROUTE`
- `ARRIVED`
- `INSTALLING`
- `WAITING_CUSTOMER_APPROVAL`
- `DONE`
- `FAILED`
- `CANCELLED`

### 5.3 `ChangeOrder.status`

- `PENDING_APPROVAL`
- `APPROVED`
- `REJECTED`
- `VOIDED`

## 6. Prisma Schema 提案

完整提案放在 [install-os-v1.prisma](/Users/jazzxx/Desktop/家電/packages/db/prisma/install-os-v1.prisma)。  
該檔案是設計草案，不會覆蓋目前執行中的 `schema.prisma`。

### 6.1 關鍵設計說明

- `ServiceRequest` 是唯一主案件編號來源。
- `ServiceRequest` 需保留 `externalOrderNo`、`partnerStoreId`、`serviceZoneId`，避免 B2B2C 對帳與派工時回頭補欄位。
- `Quote`、`ChangeOrder`、`CompletionReport` 都不可覆寫舊版本資料。
- `Attachment` 以多型關聯思路設計，但在 Prisma 方案中以明確外鍵避免難以維護。
- `CapacitySlot` 先採日 / 午時段粒度，不做即時路徑最佳化。

## 7. API 設計原則

- 對外 API 使用 REST，保留未來事件驅動空間。
- 客戶端 API、後台 API、技師 API 分網域與權限。
- 重要寫入操作需支援冪等性，例如報價接受、變更單確認、完工提交。
- 所有 API 回傳統一包含 `requestId`，方便客服與營運查詢。

## 8. 公開 API

Base path: `/api/v1`

### 8.1 商品與預檢

| Method | Path | 說明 |
| --- | --- | --- |
| `GET` | `/categories` | 取得品類列表 |
| `GET` | `/products` | 依城市、品類查詢可售 SKU |
| `GET` | `/products/{skuId}` | 取得商品與標準安裝說明 |
| `POST` | `/service-requests` | 建立案件草稿 |
| `GET` | `/service-requests/{requestNo}` | 查詢案件摘要 |
| `PATCH` | `/service-requests/{requestNo}` | 更新地址、商品、聯絡資訊 |
| `POST` | `/service-requests/{requestNo}/survey` | 提交問卷 |
| `POST` | `/service-requests/{requestNo}/attachments` | 上傳照片或文件 |
| `POST` | `/service-requests/{requestNo}/submit` | 正式送出預檢 |

### 8.2 報價與排程

| Method | Path | 說明 |
| --- | --- | --- |
| `GET` | `/service-requests/{requestNo}/quotes/latest` | 取得最新報價 |
| `POST` | `/service-requests/{requestNo}/quote-acceptance` | 接受報價 |
| `GET` | `/service-requests/{requestNo}/slots` | 查詢可預約時段 |
| `POST` | `/service-requests/{requestNo}/bookings` | 建立預約 |
| `GET` | `/service-requests/{requestNo}/timeline` | 查詢案件進度 |

### 8.3 完工、回收、補助、售後

| Method | Path | 說明 |
| --- | --- | --- |
| `GET` | `/service-requests/{requestNo}/documents` | 查詢需要補交的文件 |
| `POST` | `/service-requests/{requestNo}/documents` | 補交文件 |
| `GET` | `/service-requests/{requestNo}/completion` | 查看完工摘要 |
| `POST` | `/service-requests/{requestNo}/after-sales` | 建立售後單 |
| `GET` | `/service-requests/{requestNo}/after-sales` | 列出售後單 |

### 8.4 範例：建立案件

```http
POST /api/v1/service-requests
Content-Type: application/json

{
  "partnerId": "ptn_01",
  "customer": {
    "name": "王小明",
    "phone": "09xxxxxxxx",
    "email": "ming@example.com"
  },
  "address": {
    "city": "台北市",
    "district": "大安區",
    "line1": "仁愛路四段100號10樓"
  },
  "items": [
    {
      "skuId": "sku_ac_001",
      "quantity": 1,
      "serviceType": "AC_STANDARD_INSTALL"
    }
  ]
}
```

### 8.5 範例：最新報價回應

```json
{
  "requestId": "req_01HQ...",
  "requestNo": "SR-20260414-0001",
  "status": "QUOTED",
  "quote": {
    "quoteNo": "QT-20260414-0003",
    "version": 3,
    "currency": "TWD",
    "subtotalAmount": 28500,
    "lineItems": [
      {
        "type": "PRODUCT",
        "label": "1 對 1 分離式冷氣",
        "quantity": 1,
        "unitAmount": 25000,
        "totalAmount": 25000
      },
      {
        "type": "STANDARD_INSTALL",
        "label": "標準安裝",
        "quantity": 1,
        "unitAmount": 2500,
        "totalAmount": 2500
      },
      {
        "type": "ACCESSORY",
        "label": "加長銅管 1 米",
        "quantity": 1,
        "unitAmount": 1000,
        "totalAmount": 1000
      }
    ],
    "grandTotalAmount": 28500,
    "expiresAt": "2026-04-16T23:59:59+08:00"
  }
}
```

## 9. 後台 API

Base path: `/api/admin/v1`

### 9.1 案件與報價

| Method | Path | 權限 | 說明 |
| --- | --- | --- | --- |
| `GET` | `/service-requests` | 客服 / 營運 | 篩選案件列表 |
| `GET` | `/service-requests/{id}` | 客服 / 營運 | 取得案件詳情 |
| `POST` | `/service-requests/{id}/review` | 客服 / 營運 | 更新人工審核結果 |
| `POST` | `/service-requests/{id}/quotes` | 客服 / 營運 | 建立新報價版本 |
| `POST` | `/quotes/{id}/publish` | 客服 / 營運 | 發送報價給消費者 |

### 9.2 排程與派工

| Method | Path | 權限 | 說明 |
| --- | --- | --- | --- |
| `GET` | `/dispatch/slots` | 營運 | 查詢容量與預約使用率 |
| `POST` | `/work-orders/{id}/assign` | 營運 | 指派技師 |
| `POST` | `/capacity-slots` | 管理者 / 營運 | 新增時段容量 |
| `PATCH` | `/capacity-slots/{id}` | 管理者 / 營運 | 調整容量與封鎖時段 |

### 9.3 主檔管理

| Method | Path | 權限 | 說明 |
| --- | --- | --- | --- |
| `GET` | `/products` | 管理者 | 商品列表 |
| `POST` | `/products` | 管理者 | 建立 SKU |
| `GET` | `/service-rules` | 管理者 | 規則版本列表 |
| `POST` | `/service-rules` | 管理者 | 建立規則版本 |
| `GET` | `/technicians` | 營運 | 技師列表 |
| `POST` | `/technicians` | 營運 | 建立技師 |

## 10. 技師 API

Base path: `/api/tech/v1`

| Method | Path | 說明 |
| --- | --- | --- |
| `GET` | `/jobs` | 取得待接單 / 今日工單 |
| `POST` | `/jobs/{id}/accept` | 接單 |
| `POST` | `/jobs/{id}/reject` | 拒單並填原因 |
| `POST` | `/jobs/{id}/check-in` | 到場打卡 |
| `POST` | `/jobs/{id}/change-orders` | 建立現場變更單 |
| `POST` | `/change-orders/{id}/customer-signature` | 上傳顧客同意 |
| `POST` | `/jobs/{id}/completion` | 提交完工 |

## 11. 權限矩陣

| 模組 | 消費者 | 客服 | 營運 | 技師 | 管理者 |
| --- | --- | --- | --- | --- | --- |
| 建立案件 | 可 | 可代建 | 可代建 | 不可 | 可 |
| 提交問卷 | 可 | 可代填 | 可代填 | 不可 | 可 |
| 建立報價 | 不可 | 可 | 可 | 不可 | 可 |
| 指派技師 | 不可 | 不可 | 可 | 不可 | 可 |
| 建立變更單 | 不可 | 不可 | 可代建 | 可 | 可 |
| 上傳完工 | 不可 | 不可 | 可檢視 | 可 | 可 |
| 管理商品規則 | 不可 | 不可 | 限讀 | 不可 | 可 |

## 12. 事件與通知

建議至少發出以下領域事件：

- `service_request.submitted`
- `quote.published`
- `quote.accepted`
- `booking.confirmed`
- `work_order.assigned`
- `technician.arrived`
- `change_order.approved`
- `completion_report.submitted`
- `recycle_case.completed`
- `subsidy_case.documents_missing`
- `after_sales_ticket.created`

通知通道建議：

- 消費者：LINE / SMS / Email
- 技師：App Push / SMS
- 內部：站內通知 + Email digest

## 13. 錯誤處理規格

```json
{
  "requestId": "req_01HQ...",
  "error": {
    "code": "SLOT_NOT_AVAILABLE",
    "message": "所選時段已滿，請重新選擇其他可預約時段。",
    "details": {
      "slotId": "slot_123"
    }
  }
}
```

常用錯誤碼：

- `VALIDATION_ERROR`
- `REQUEST_NOT_FOUND`
- `QUOTE_EXPIRED`
- `SLOT_NOT_AVAILABLE`
- `TECHNICIAN_NOT_ELIGIBLE`
- `CHANGE_ORDER_ALREADY_APPROVED`
- `ATTACHMENT_MISSING`
- `UNAUTHORIZED`
- `FORBIDDEN`
