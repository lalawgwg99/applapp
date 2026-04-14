import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@repo/db";
import { createRequestId, fail, failValidation, ok } from "@/lib/api-response";

function generateWorkOrderNo() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `WO-${date}-${rand}`;
}

const paramsSchema = z.object({ id: z.string().min(1) });
const bodySchema = z.object({ technicianId: z.string().min(1) });

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const requestId = createRequestId();
  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) {
    return failValidation(requestId, "案件 ID 格式錯誤", parsedParams.error);
  }

  const parsedBody = bodySchema.safeParse(await req.json());
  if (!parsedBody.success) {
    return failValidation(requestId, "技師指派欄位格式錯誤", parsedBody.error);
  }

  const request = await prisma.serviceRequest.findUnique({
    where: { id: parsedParams.data.id },
    include: { workOrders: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!request) {
    return fail(requestId, 404, "REQUEST_NOT_FOUND", "案件不存在");
  }

  const creator = await prisma.staffUser.findFirst({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
  if (!creator) {
    return fail(requestId, 500, "INTERNAL_ERROR", "請先建立後台帳號");
  }

  const workOrder =
    request.workOrders[0] ??
    (await prisma.workOrder.create({
      data: {
        serviceRequestId: request.id,
        workOrderNo: generateWorkOrderNo(),
        status: "PENDING",
        createdById: creator.id,
      },
    }));

  const assignment = await prisma.workAssignment.create({
    data: { workOrderId: workOrder.id, technicianId: parsedBody.data.technicianId, status: "PENDING" },
  });

  await prisma.serviceRequest.update({
    where: { id: parsedParams.data.id },
    data: { status: "DISPATCHED" },
  });

  return ok(requestId, { assignment }, 201);
}

