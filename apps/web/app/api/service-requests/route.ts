import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@repo/db";
import { createRequestId, fail, failValidation, ok } from "@/lib/api-response";

function generateRequestNo() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SR-${date}-${rand}`;
}

const createServiceRequestSchema = z.object({
  partnerId: z.string().optional(),
  customer: z.object({
    name: z.string().min(1),
    phone: z.string().regex(/^09\d{8}$/),
    email: z.string().email().optional(),
  }),
  address: z.object({
    city: z.string().min(1),
    district: z.string().min(1),
    line1: z.string().min(1),
  }),
  items: z
    .array(
      z.object({
        skuId: z.string().min(1),
        quantity: z.number().int().positive(),
        serviceType: z.enum([
          "AC_STANDARD_INSTALL",
          "FRIDGE_DELIVERY_INSTALL",
          "WASHER_DELIVERY_INSTALL",
          "TV_DELIVERY_INSTALL",
          "TV_WALL_MOUNT",
        ]),
      }),
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  const requestId = createRequestId();
  const parsed = createServiceRequestSchema.safeParse(await req.json());
  if (!parsed.success) {
    return failValidation(requestId, "建立案件參數錯誤", parsed.error);
  }

  const body = parsed.data;
  const partner =
    (body.partnerId ? await prisma.partner.findUnique({ where: { id: body.partnerId } }) : null) ||
    (await prisma.partner.findFirst({ where: { isActive: true }, orderBy: { createdAt: "asc" } }));
  if (!partner) {
    return fail(requestId, 500, "INTERNAL_ERROR", "尚未設定合作通路");
  }

  const zone = await prisma.serviceZone.findFirst({
    where: { city: body.address.city, isActive: true },
    orderBy: { createdAt: "asc" },
  });
  if (!zone) {
    return fail(requestId, 409, "SLOT_NOT_AVAILABLE", "目前該縣市尚未開放服務");
  }

  const customer = await prisma.customer.upsert({
    where: { phone: body.customer.phone },
    update: {
      name: body.customer.name,
      email: body.customer.email ?? null,
    },
    create: {
      name: body.customer.name,
      phone: body.customer.phone,
      email: body.customer.email ?? null,
    },
  });

  const address = await prisma.address.create({
    data: {
      city: body.address.city,
      district: body.address.district,
      line1: body.address.line1,
    },
  });

  const firstSku = await prisma.productSku.findUnique({ where: { id: body.items[0].skuId } });
  if (!firstSku) {
    return fail(requestId, 404, "REQUEST_NOT_FOUND", "商品不存在");
  }

  const serviceRequest = await prisma.serviceRequest.create({
    data: {
      requestNo: generateRequestNo(),
      partnerId: partner.id,
      customerId: customer.id,
      addressId: address.id,
      serviceZoneId: zone.id,
      category: firstSku.category,
      status: "DRAFT",
      contactName: customer.name,
      contactPhone: customer.phone,
      items: {
        create: body.items.map((item) => ({
          productSkuId: item.skuId,
          serviceType: item.serviceType,
          quantity: item.quantity,
        })),
      },
    },
  });

  return ok(requestId, { requestNo: serviceRequest.requestNo, requestDbId: serviceRequest.id }, 201);
}

