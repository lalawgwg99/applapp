import type { FormField } from "@repo/types";

// 每個服務的動態表單欄位定義
export const serviceSchemas: Record<string, { name: string; fields: FormField[] }> = {
  "ac-install": {
    name: "冷氣安裝",
    fields: [
      { key: "brand",    label: "冷氣品牌",   type: "text",   required: true,  placeholder: "例：大金、日立、三菱" },
      { key: "type",     label: "冷氣類型",   type: "radio",  required: true,  options: ["分離式", "窗型", "移動式"] },
      { key: "btu",      label: "冷氣噸數",   type: "select", required: true,  options: ["1噸以下", "1~1.5噸", "1.5~2噸", "2噸以上", "不確定"] },
      { key: "floor",    label: "安裝樓層",   type: "number", required: true,  placeholder: "例：3" },
      { key: "note",     label: "補充說明",   type: "textarea", required: false, placeholder: "例：需要打牆、舊機拆除等" },
    ],
  },
  "ac-repair": {
    name: "冷氣維修",
    fields: [
      { key: "brand",    label: "冷氣品牌",   type: "text",   required: true,  placeholder: "例：大金、日立" },
      { key: "symptom",  label: "故障症狀",   type: "checkbox", required: true, options: ["不冷", "漏水", "異音", "無法開機", "遙控器故障", "其他"] },
      { key: "age",      label: "機齡（年）", type: "select", required: false, options: ["1年以下", "1~3年", "3~5年", "5~10年", "10年以上"] },
      { key: "note",     label: "補充說明",   type: "textarea", required: false },
    ],
  },
  "ac-clean": {
    name: "冷氣清洗",
    fields: [
      { key: "brand",    label: "冷氣品牌",   type: "text",   required: false },
      { key: "type",     label: "冷氣類型",   type: "radio",  required: true,  options: ["分離式室內機", "分離式室外機", "窗型"] },
      { key: "qty",      label: "清洗台數",   type: "number", required: true,  placeholder: "1" },
      { key: "note",     label: "補充說明",   type: "textarea", required: false },
    ],
  },
  "fridge-repair": {
    name: "冰箱維修",
    fields: [
      { key: "brand",    label: "冰箱品牌",   type: "text",   required: true },
      { key: "type",     label: "冰箱類型",   type: "radio",  required: true,  options: ["單門", "雙門", "對開", "三門以上"] },
      { key: "symptom",  label: "故障症狀",   type: "checkbox", required: true, options: ["不冷", "結冰", "漏水", "異音", "門封條損壞", "其他"] },
      { key: "note",     label: "補充說明",   type: "textarea", required: false },
    ],
  },
  "washer-repair": {
    name: "洗衣機維修",
    fields: [
      { key: "brand",    label: "洗衣機品牌", type: "text",   required: true },
      { key: "type",     label: "洗衣機類型", type: "radio",  required: true,  options: ["直立式", "滾筒式"] },
      { key: "symptom",  label: "故障症狀",   type: "checkbox", required: true, options: ["不脫水", "漏水", "異音", "無法啟動", "面板故障", "其他"] },
      { key: "note",     label: "補充說明",   type: "textarea", required: false },
    ],
  },
  "tv-repair": {
    name: "電視維修",
    fields: [
      { key: "brand",    label: "電視品牌",   type: "text",   required: true },
      { key: "size",     label: "螢幕尺寸",   type: "select", required: false, options: ["32吋以下", "32~43吋", "43~55吋", "55~65吋", "65吋以上"] },
      { key: "symptom",  label: "故障症狀",   type: "checkbox", required: true, options: ["無畫面", "花屏", "背光異常", "無聲音", "無法開機", "其他"] },
      { key: "note",     label: "補充說明",   type: "textarea", required: false },
    ],
  },
};
