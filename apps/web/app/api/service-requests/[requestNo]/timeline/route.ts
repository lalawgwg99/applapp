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
      siteSurvey: true,
      quotes: { orderBy: { version: "desc" }, take: 1 },
      workOrders: { orderBy: { createdAt: "desc" }, take: 1 },
      recycleCases: { orderBy: { createdAt: "desc" }, take: 1 },
      subsidyCases: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!request) {
    return fail(requestId, 404, "REQUEST_NOT_FOUND", "案件不存在");
  }

  const events = [
    { key: "SUBMITTED", label: "已建立案件", at: request.createdAt },
    { key: "SURVEY", label: "已提交預檢問卷", at: request.siteSurvey?.submittedAt ?? null },
    { key: "QUOTED", label: "已產生報價", at: request.quotes[0]?.publishedAt ?? null },
    { key: "SCHEDULED", label: "已完成預約", at: request.workOrders[0]?.createdAt ?? null },
    { key: "RECYCLE", label: "回收進度更新", at: request.recycleCases[0]?.completedAt ?? null },
    { key: "SUBSIDY", label: "補助進度更新", at: request.subsidyCases[0]?.submittedAt ?? null },
  ].filter((item) => item.at);

  return ok(requestId, { requestNo: request.requestNo, status: request.status, events });
}

