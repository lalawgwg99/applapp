import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@repo/db";
import { createRequestId, fail, failValidation, ok } from "@/lib/api-response";

const querySchema = z.object({
  orderNo: z.string().min(1),
  phone: z.string().regex(/^09\d{8}$/),
});

export async function GET(req: NextRequest) {
  const requestId = createRequestId();
  const parsed = querySchema.safeParse({
    orderNo: req.nextUrl.searchParams.get("orderNo"),
    phone: req.nextUrl.searchParams.get("phone"),
  });
  if (!parsed.success) {
    return failValidation(requestId, "請提供有效的訂單編號與手機號碼", parsed.error);
  }

  const request = await prisma.serviceRequest.findFirst({
    where: {
      requestNo: parsed.data.orderNo,
      customer: { phone: parsed.data.phone },
    },
    include: {
      address: true,
      items: { include: { productSku: true } },
      quotes: { orderBy: { version: "desc" }, take: 1, include: { lineItems: { orderBy: { sortOrder: "asc" } } } },
      workOrders: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: { assignments: { include: { technician: { select: { name: true, phone: true } } } } },
      },
    },
  });

  if (!request) {
    return fail(requestId, 404, "REQUEST_NOT_FOUND", "查無此訂單，請確認訂單編號與手機號碼");
  }

  const latestWorkOrder = request.workOrders[0];
  const latestAssignment = latestWorkOrder?.assignments[0] ?? null;

  return ok(requestId, {
    orderNo: request.requestNo,
    status: request.status,
    serviceType: request.items[0]?.productSku.name ?? "未指定",
    city: request.address.city,
    district: request.address.district,
    preferredDate: request.preferredDate,
    preferredTime: request.preferredNote,
    quote: request.quotes[0] ?? null,
    technician: latestAssignment?.technician ?? null,
    scheduledAt: latestWorkOrder?.scheduledStartAt ?? null,
    csNote: null,
    supplementNote: request.status === "NEEDS_MORE_INFO" ? "請補充安裝環境照片" : null,
    createdAt: request.createdAt,
  });
}

