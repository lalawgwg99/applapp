export type {
  Address,
  AfterSalesTicket,
  Attachment,
  CapacitySlot,
  ChangeOrder,
  CompletionReport,
  Customer,
  Partner,
  PartnerStore,
  ProductSku,
  Quote,
  QuoteLineItem,
  RecycleCase,
  RiskAssessment,
  ServiceRequest,
  ServiceRequestItem,
  ServiceRuleSet,
  ServiceZone,
  SiteSurvey,
  StaffUser,
  SubsidyCase,
  SurveyAnswer,
  Technician,
  TechnicianSkill,
  TechnicianZone,
  WorkAssignment,
  WorkOrder,
} from "@prisma/client";
export type {
  AfterSalesStatus,
  AssignmentStatus,
  AttachmentKind,
  AttachmentOwnerType,
  ChangeOrderStatus,
  ProductCategory,
  QuoteLineItemType,
  QuoteStatus,
  RecycleStatus,
  RiskLevel,
  ServiceRequestStatus,
  ServiceType,
  StaffRole,
  SubsidyStatus,
  WorkOrderStatus,
} from "@prisma/client";

// 動態表單欄位定義
export type FormFieldType = "text" | "number" | "select" | "radio" | "checkbox" | "textarea" | "date" | "file";

export interface FormField {
  key: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  options?: string[];       // for select/radio/checkbox
  placeholder?: string;
  hint?: string;
}

export interface ServiceFormSchema {
  fields: FormField[];
}

// 報價項目
export interface QuoteItem {
  name: string;
  qty: number;
  unitPrice: number;
}
