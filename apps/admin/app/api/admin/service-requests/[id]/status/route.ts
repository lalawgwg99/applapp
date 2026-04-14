import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma, ServiceRequestStatus } from "@repo/db";
import { createRequestId, fail, failValidation, ok } from "@/lib/api-response";

const paramsSchema = z.object({ id: z.string().min(1) });
const bodySchema = z.object({ status: z.nativeEnum(ServiceRequestStatus) });

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const requestId = createRequestId();
  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) {
    return failValidation(requestId, "案件 ID 格式錯誤", parsedParams.error);
  }

  const parsedBody = bodySchema.safeParse(await req.json());
  if (!parsedBody.success) {
    return failValidation(requestId, "狀態欄位格式錯誤", parsedBody.error);
  }

  try {
    const request = await prisma.serviceRequest.update({
      where: { id: parsedParams.data.id },
      data: { status: parsedBody.data.status },
    });
    return ok(requestId, { request }, 200);
  } catch {
    return fail(requestId, 404, "REQUEST_NOT_FOUND", "案件不存在");
  }
}
