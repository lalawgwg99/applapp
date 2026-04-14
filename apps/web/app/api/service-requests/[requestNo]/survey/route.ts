import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@repo/db";
import { createRequestId, fail, failValidation, ok } from "@/lib/api-response";

const paramsSchema = z.object({ requestNo: z.string().min(1) });
const bodySchema = z.object({
  answers: z.record(z.union([z.string(), z.number(), z.boolean(), z.array(z.string())])).refine((data) => Object.keys(data).length > 0),
});

export async function POST(req: NextRequest, { params }: { params: { requestNo: string } }) {
  const requestId = createRequestId();

  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) {
    return failValidation(requestId, "requestNo 格式錯誤", parsedParams.error);
  }

  const parsedBody = bodySchema.safeParse(await req.json());
  if (!parsedBody.success) {
    return failValidation(requestId, "問卷內容格式錯誤", parsedBody.error);
  }

  const request = await prisma.serviceRequest.findUnique({
    where: { requestNo: parsedParams.data.requestNo },
    include: { siteSurvey: true },
  });
  if (!request) {
    return fail(requestId, 404, "REQUEST_NOT_FOUND", "案件不存在");
  }

  const survey =
    request.siteSurvey ??
    (await prisma.siteSurvey.create({
      data: { serviceRequestId: request.id },
    }));

  await prisma.surveyAnswer.deleteMany({ where: { siteSurveyId: survey.id } });

  const entries = Object.entries(parsedBody.data.answers);
  for (const [questionKey, value] of entries) {
    await prisma.surveyAnswer.create({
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

  const requiresSiteSurvey = !entries.some(([key]) => key.toLowerCase().includes("outdoor"));
  await prisma.riskAssessment.create({
    data: {
      serviceRequestId: request.id,
      version: 1,
      level: requiresSiteSurvey ? "REQUIRES_SITE_SURVEY" : "MEDIUM",
      conclusion: requiresSiteSurvey ? "缺少關鍵現場資訊，需先場勘" : "可進入報價流程",
      requiresManualReview: requiresSiteSurvey,
      requiresSiteSurvey,
      ruleSnapshot: { source: "manual-survey-submit" },
    },
  });

  await prisma.siteSurvey.update({
    where: { id: survey.id },
    data: { submittedAt: new Date(), reviewNote: "已提交問卷" },
  });

  await prisma.serviceRequest.update({
    where: { id: request.id },
    data: { status: "UNDER_REVIEW" },
  });

  return ok(requestId, { requestNo: request.requestNo, status: "UNDER_REVIEW" });
}

