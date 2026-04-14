import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@repo/db";
import { createRequestId, fail, failValidation, ok } from "@/lib/api-response";

const paramsSchema = z.object({ requestNo: z.string().min(1) });

export async function GET(_req: NextRequest, { params }: { params: { requestNo: string } }) {
  const requestId = createRequestId();
  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) {
    return failValidation(requestId, "requestNo 格式錯誤", parsedParams.error);
  }

  const request = await prisma.serviceRequest.findUnique({
    where: { requestNo: parsedParams.data.requestNo },
    include: {
      quotes: {
        orderBy: { version: "desc" },
        take: 1,
        include: { lineItems: { orderBy: { sortOrder: "asc" } } },
      },
    },
  });
  if (!request) {
    return fail(requestId, 404, "REQUEST_NOT_FOUND", "案件不存在");
  }

  return ok(requestId, { requestNo: request.requestNo, status: request.status, quote: request.quotes[0] ?? null });
}

