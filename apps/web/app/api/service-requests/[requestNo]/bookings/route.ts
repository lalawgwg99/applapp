import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@repo/db";
import { createRequestId, fail, failValidation, ok } from "@/lib/api-response";

function generateWorkOrderNo() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `WO-${date}-${rand}`;
}

const paramsSchema = z.object({ requestNo: z.string().min(1) });
const bodySchema = z.object({ slotId: z.string().min(1) });

export async function POST(req: NextRequest, { params }: { params: { requestNo: string } }) {
  const requestId = createRequestId();
  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) {
    return failValidation(requestId, "requestNo 格式錯誤", parsedParams.error);
  }

  const parsedBody = bodySchema.safeParse(await req.json());
  if (!parsedBody.success) {
    return failValidation(requestId, "預約參數格式錯誤", parsedBody.error);
  }

  const request = await prisma.serviceRequest.findUnique({
    where: { requestNo: parsedParams.data.requestNo },
    include: { items: true },
  });
  if (!request) {
    return fail(requestId, 404, "REQUEST_NOT_FOUND", "案件不存在");
  }
  if (request.status !== "QUOTE_ACCEPTED" && request.status !== "QUOTED") {
    return fail(requestId, 409, "SLOT_NOT_AVAILABLE", "案件尚未可預約");
  }

  const slot = await prisma.capacitySlot.findUnique({ where: { id: parsedBody.data.slotId } });
  if (!slot || slot.isBlocked || slot.capacityBooked >= slot.capacityTotal) {
    return fail(requestId, 409, "SLOT_NOT_AVAILABLE", "時段不可預約");
  }

  const creator = await prisma.staffUser.findFirst({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
  if (!creator) {
    return fail(requestId, 500, "INTERNAL_ERROR", "系統尚未設定後台使用者");
  }

  const workOrder = await prisma.$transaction(async (tx) => {
    await tx.capacitySlot.update({
      where: { id: slot.id },
      data: { capacityBooked: { increment: 1 } },
    });

    const created = await tx.workOrder.create({
      data: {
        serviceRequestId: request.id,
        capacitySlotId: slot.id,
        workOrderNo: generateWorkOrderNo(),
        status: "CONFIRMED",
        scheduledDate: slot.date,
        scheduledStartAt: slot.startAt,
        scheduledEndAt: slot.endAt,
        createdById: creator.id,
      },
    });

    const technician = await tx.technician.findFirst({
      where: {
        isActive: true,
        skills: {
          some: {
            serviceType: request.items[0]?.serviceType,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    if (technician) {
      await tx.workAssignment.create({
        data: {
          workOrderId: created.id,
          technicianId: technician.id,
          status: "PENDING",
        },
      });
    }

    await tx.serviceRequest.update({
      where: { id: request.id },
      data: { status: "SCHEDULED" },
    });

    return created;
  });

  return ok(requestId, { requestNo: request.requestNo, workOrderNo: workOrder.workOrderNo, status: "SCHEDULED" }, 201);
}

