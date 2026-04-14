import { z } from "zod";
import { prisma } from "@repo/db";
import { createRequestId, fail, failValidation, ok } from "@/lib/api-response";

const paramsSchema = z.object({ requestNo: z.string().min(1) });

export async function POST(_: Request, { params }: { params: { requestNo: string } }) {
  const requestId = createRequestId();
  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) {
    return failValidation(requestId, "requestNo 格式錯誤", parsedParams.error);
  }

  const request = await prisma.serviceRequest.findUnique({
    where: { requestNo: parsedParams.data.requestNo },
    include: { quotes: { orderBy: { version: "desc" }, take: 1 } },
  });
  if (!request) {
    return fail(requestId, 404, "REQUEST_NOT_FOUND", "案件不存在");
  }
  const latestQuote = request.quotes[0];
  if (!latestQuote) {
    return fail(requestId, 409, "QUOTE_EXPIRED", "尚無可接受的報價");
  }

  if (latestQuote.validUntil && latestQuote.validUntil < new Date()) {
    return fail(requestId, 409, "QUOTE_EXPIRED", "報價已過期");
  }

  await prisma.$transaction([
    prisma.quote.update({
      where: { id: latestQuote.id },
      data: { status: "ACCEPTED", acceptedAt: new Date() },
    }),
    prisma.serviceRequest.update({
      where: { id: request.id },
      data: { status: "QUOTE_ACCEPTED" },
    }),
  ]);

  return ok(requestId, { requestNo: request.requestNo, status: "QUOTE_ACCEPTED" });
}

