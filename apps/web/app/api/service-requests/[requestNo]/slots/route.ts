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
    include: { items: true },
  });
  if (!request) {
    return fail(requestId, 404, "REQUEST_NOT_FOUND", "案件不存在");
  }

  const serviceType = request.items[0]?.serviceType;
  if (!serviceType || !request.serviceZoneId) {
    return fail(requestId, 409, "SLOT_NOT_AVAILABLE", "案件缺少排程資訊");
  }

  const slots = await prisma.capacitySlot.findMany({
    where: {
      serviceZoneId: request.serviceZoneId,
      serviceType,
      date: { gte: new Date() },
      isBlocked: false,
    },
    orderBy: [{ date: "asc" }, { startAt: "asc" }],
    take: 14,
  });

  const availableSlots = slots.filter((slot) => slot.capacityBooked < slot.capacityTotal);

  return ok(requestId, {
    requestNo: request.requestNo,
    slots: availableSlots.map((slot) => ({
      id: slot.id,
      date: slot.date,
      startAt: slot.startAt,
      endAt: slot.endAt,
      remaining: slot.capacityTotal - slot.capacityBooked,
    })),
  });
}

