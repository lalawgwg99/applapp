import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma, QuoteLineItemType } from "@repo/db";
import { createRequestId, fail, failValidation, ok } from "@/lib/api-response";

function generateQuoteNo() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `QT-${date}-${rand}`;
}

const paramsSchema = z.object({ id: z.string().min(1) });
const bodySchema = z.object({
  totalAmount: z.number().int().positive(),
  note: z.string().optional(),
  lineItems: z
    .array(
      z.object({
        type: z.nativeEnum(QuoteLineItemType),
        label: z.string(),
        quantity: z.number().int().positive(),
        unitAmount: z.number().int().nonnegative(),
        totalAmount: z.number().int().nonnegative(),
      }),
    )
    .optional(),
});

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const requestId = createRequestId();
  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) {
    return failValidation(requestId, "案件 ID 格式錯誤", parsedParams.error);
  }

  const parsedBody = bodySchema.safeParse(await req.json());
  if (!parsedBody.success) {
    return failValidation(requestId, "報價欄位格式錯誤", parsedBody.error);
  }

  const serviceRequest = await prisma.serviceRequest.findUnique({
    where: { id: parsedParams.data.id },
    include: { quotes: { orderBy: { version: "desc" }, take: 1 } },
  });
  if (!serviceRequest) {
    return fail(requestId, 404, "REQUEST_NOT_FOUND", "案件不存在");
  }

  const cs = await prisma.staffUser.findFirst({
    where: { role: "CS_AGENT", isActive: true },
    orderBy: { createdAt: "asc" },
  });
  if (!cs) {
    return fail(requestId, 500, "INTERNAL_ERROR", "請先建立客服帳號");
  }

  const { totalAmount, note, lineItems } = parsedBody.data;
  const nextVersion = (serviceRequest.quotes[0]?.version ?? 0) + 1;

  const quote = await prisma.quote.create({
    data: {
      serviceRequestId: parsedParams.data.id,
      quoteNo: generateQuoteNo(),
      version: nextVersion,
      status: "PUBLISHED",
      subtotalAmount: totalAmount,
      grandTotalAmount: totalAmount,
      note: note ?? null,
      validUntil: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
      createdById: cs.id,
      publishedAt: new Date(),
      lineItems: {
        create:
          Array.isArray(lineItems) && lineItems.length > 0
            ? lineItems.map((item) => ({
                type: item.type,
                label: item.label,
                quantity: item.quantity,
                unitAmount: item.unitAmount,
                totalAmount: item.totalAmount,
              }))
            : [{ type: "STANDARD_INSTALL", label: "標準安裝", quantity: 1, unitAmount: totalAmount, totalAmount }],
      },
    },
    include: { lineItems: true },
  });

  await prisma.serviceRequest.update({
    where: { id: parsedParams.data.id },
    data: { status: "QUOTED" },
  });

  return ok(requestId, { quote }, 201);
}
