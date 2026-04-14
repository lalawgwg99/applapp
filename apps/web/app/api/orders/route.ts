import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@repo/db";
import { createRequestId, fail, failValidation, ok } from "@/lib/api-response";

function generateRequestNo() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SR-${date}-${rand}`;
}

function generateQuoteNo() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `QT-${date}-${rand}`;
}

function resolveCategory(serviceSlug: string) {
  if (serviceSlug.startsWith("ac-")) return { category: "AIR_CONDITIONER" as const, serviceType: "AC_STANDARD_INSTALL" as const };
  if (serviceSlug.startsWith("fridge-")) return { category: "REFRIGERATOR" as const, serviceType: "FRIDGE_DELIVERY_INSTALL" as const };
  if (serviceSlug.startsWith("washer-")) return { category: "WASHING_MACHINE" as const, serviceType: "WASHER_DELIVERY_INSTALL" as const };
  return { category: "TELEVISION" as const, serviceType: "TV_DELIVERY_INSTALL" as const };
}

const createOrderSchema = z.object({
  serviceSlug: z.string().min(1),
  formData: z
    .object({
      _name: z.string().min(1),
      _phone: z.string().regex(/^09\d{8}$/),
      _city: z.string().min(1),
      _district: z.string().min(1),
      _address: z.string().min(1),
      _preferredDate: z.string().optional(),
      _preferredTime: z.string().optional(),
    })
    .passthrough(),
});

export async function POST(req: NextRequest) {
  const requestId = createRequestId();

  try {
    const parsed = createOrderSchema.safeParse(await req.json());
    if (!parsed.success) {
      return failValidation(requestId, "請檢查送單欄位格式", parsed.error);
    }

    const { serviceSlug, formData } = parsed.data;
    const { category, serviceType } = resolveCategory(serviceSlug);

    const partner = await prisma.partner.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });
    if (!partner) {
      return fail(requestId, 500, "INTERNAL_ERROR", "系統尚未設定合作通路");
    }

    const sku = await prisma.productSku.findFirst({
      where: { category, serviceType, isActive: true },
      orderBy: { createdAt: "asc" },
    });
    if (!sku) {
      return fail(requestId, 409, "REQUEST_NOT_FOUND", "目前尚無可用商品方案");
    }

    const zone = await prisma.serviceZone.findFirst({
      where: { city: formData._city, isActive: true },
      orderBy: { createdAt: "asc" },
    });
    if (!zone) {
      return fail(requestId, 409, "SLOT_NOT_AVAILABLE", "目前該縣市尚未開放服務");
    }

    const csUser = await prisma.staffUser.findFirst({
      where: { role: "CS_AGENT", isActive: true },
      orderBy: { createdAt: "asc" },
    });
    if (!csUser) {
      return fail(requestId, 500, "INTERNAL_ERROR", "系統尚未設定客服帳號");
    }

    const customer = await prisma.customer.upsert({
      where: { phone: formData._phone },
      update: { name: formData._name },
      create: {
        name: formData._name,
        phone: formData._phone,
      },
    });

    const address = await prisma.address.create({
      data: {
        city: formData._city,
        district: formData._district,
        line1: formData._address,
      },
    });

    const { _name, _phone, _city, _district, _address, _preferredDate, _preferredTime, ...serviceFormData } = formData;

    const created = await prisma.$transaction(async (tx) => {
      const serviceRequest = await tx.serviceRequest.create({
        data: {
          requestNo: generateRequestNo(),
          partnerId: partner.id,
          customerId: customer.id,
          addressId: address.id,
          serviceZoneId: zone.id,
          status: "QUOTED",
          category,
          contactName: _name,
          contactPhone: _phone,
          preferredDate: _preferredDate ? new Date(_preferredDate) : null,
          preferredNote: _preferredTime ? `preferredTime=${_preferredTime}` : null,
        },
      });

      await tx.serviceRequestItem.create({
        data: {
          serviceRequestId: serviceRequest.id,
          productSkuId: sku.id,
          serviceType,
          quantity: 1,
          unitPrice: 25000,
        },
      });

      const survey = await tx.siteSurvey.create({
        data: {
          serviceRequestId: serviceRequest.id,
          submittedAt: new Date(),
          reviewNote: "由前台問卷自動建立",
        },
      });

      const entries = Object.entries(serviceFormData as Record<string, unknown>);
      for (const [questionKey, value] of entries) {
        await tx.surveyAnswer.create({
          data: {
            siteSurveyId: survey.id,
            questionKey,
            valueText: typeof value === "string" ? value : null,
            valueNumber: typeof value === "number" ? value : null,
            valueBoolean: typeof value === "boolean" ? value : null,
            valueJson: Array.isArray(value) ? value : undefined,
          },
        });
      }

      const hasOutdoorUnitPhoto = entries.some(([key]) => key.toLowerCase().includes("outdoor"));
      await tx.riskAssessment.create({
        data: {
          serviceRequestId: serviceRequest.id,
          version: 1,
          level: hasOutdoorUnitPhoto ? "MEDIUM" : "REQUIRES_SITE_SURVEY",
          conclusion: hasOutdoorUnitPhoto ? "可先進行標準報價，現場再確認" : "缺少室外機資訊，建議先場勘",
          requiresManualReview: !hasOutdoorUnitPhoto,
          requiresSiteSurvey: !hasOutdoorUnitPhoto,
          ruleSnapshot: { source: "frontend-v1", serviceSlug },
        },
      });

      const baseAmount = category === "AIR_CONDITIONER" ? 25000 : 18000;
      const installAmount = category === "AIR_CONDITIONER" ? 2500 : 1500;
      const quote = await tx.quote.create({
        data: {
          serviceRequestId: serviceRequest.id,
          quoteNo: generateQuoteNo(),
          version: 1,
          status: "PUBLISHED",
          subtotalAmount: baseAmount + installAmount,
          grandTotalAmount: baseAmount + installAmount,
          note: "此為初估報價，現場若遇特殊施工需求將以變更單確認",
          validUntil: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
          createdById: csUser.id,
          publishedAt: new Date(),
          lineItems: {
            create: [
              { type: "PRODUCT", label: sku.name, quantity: 1, unitAmount: baseAmount, totalAmount: baseAmount, sortOrder: 1 },
              { type: "STANDARD_INSTALL", label: "標準安裝", quantity: 1, unitAmount: installAmount, totalAmount: installAmount, sortOrder: 2 },
            ],
          },
        },
      });

      return { serviceRequest, quote };
    });

    return ok(requestId, { requestNo: created.serviceRequest.requestNo, requestDbId: created.serviceRequest.id, quoteNo: created.quote.quoteNo }, 201);
  } catch (error) {
    console.error(error);
    return fail(requestId, 500, "INTERNAL_ERROR", "系統錯誤，請稍後再試");
  }
}

