import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const partner = await prisma.partner.upsert({
    where: { code: "PCHOME_DEMO" },
    update: { name: "示範通路" },
    create: { code: "PCHOME_DEMO", name: "示範通路" },
  });

  const store = await prisma.partnerStore.upsert({
    where: { partnerId_code: { partnerId: partner.id, code: "TP01" } },
    update: { name: "台北旗艦店" },
    create: {
      partnerId: partner.id,
      code: "TP01",
      name: "台北旗艦店",
      city: "台北市",
      district: "中山區",
    },
  });

  const zone = await prisma.serviceZone.upsert({
    where: { code: "TP_MAIN" },
    update: { name: "台北主區" },
    create: {
      code: "TP_MAIN",
      name: "台北主區",
      city: "台北市",
      district: "中山區",
      isRemoteArea: false,
    },
  });

  const sku = await prisma.productSku.upsert({
    where: { skuCode: "AC-INV-001" },
    update: { name: "1 對 1 變頻分離式冷氣", partnerId: partner.id },
    create: {
      partnerId: partner.id,
      skuCode: "AC-INV-001",
      name: "1 對 1 變頻分離式冷氣",
      brand: "示範品牌",
      category: "AIR_CONDITIONER",
      serviceType: "AC_STANDARD_INSTALL",
      capacitySpec: "1.5 噸",
      widthMm: 900,
      heightMm: 300,
      depthMm: 240,
    },
  });

  await prisma.serviceRuleSet.upsert({
    where: { category_serviceType_version: { category: "AIR_CONDITIONER", serviceType: "AC_STANDARD_INSTALL", version: 1 } },
    update: { skuId: sku.id },
    create: {
      skuId: sku.id,
      category: "AIR_CONDITIONER",
      serviceType: "AC_STANDARD_INSTALL",
      version: 1,
      name: "冷氣標準安裝 V1",
      effectiveFrom: new Date("2026-01-01T00:00:00+08:00"),
      standardScope: {
        includedCopperPipeMeters: 3,
        includedDrainPipeMeters: 3,
        includedBrackets: true,
      },
      surchargeRules: {
        floorFeePerLevel: 300,
        remoteAreaFee: 500,
        copperPipePerMeter: 1000,
      },
      riskRules: {
        requireSiteSurveyWhenNoOutdoorUnitPhoto: true,
        highRiskWhenNoElevatorAbove7F: true,
      },
    },
  });

  const technician = await prisma.technician.upsert({
    where: { code: "TECH-001" },
    update: { name: "王技師" },
    create: {
      code: "TECH-001",
      name: "王技師",
      phone: "0912345678",
      email: "tech001@example.com",
      rating: 4.8,
    },
  });

  await prisma.technicianSkill.upsert({
    where: { technicianId_serviceType: { technicianId: technician.id, serviceType: "AC_STANDARD_INSTALL" } },
    update: {},
    create: {
      technicianId: technician.id,
      serviceType: "AC_STANDARD_INSTALL",
      level: "SENIOR",
    },
  });

  await prisma.technicianZone.upsert({
    where: { technicianId_serviceZoneId: { technicianId: technician.id, serviceZoneId: zone.id } },
    update: {},
    create: {
      technicianId: technician.id,
      serviceZoneId: zone.id,
    },
  });

  await prisma.staffUser.upsert({
    where: { phone: "0900000001" },
    update: { name: "客服小美" },
    create: {
      name: "客服小美",
      phone: "0900000001",
      email: "cs@example.com",
      role: "CS_AGENT",
    },
  });

  await prisma.staffUser.upsert({
    where: { phone: "0900000002" },
    update: { name: "營運小安" },
    create: {
      name: "營運小安",
      phone: "0900000002",
      email: "ops@example.com",
      role: "OPS",
    },
  });

  // 建立近期可預約時段，先用半天時段粒度即可支撐 MVP。
  const today = new Date();
  const baseDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const slots = [0, 1, 2].flatMap((offset) => {
    const date = new Date(baseDate);
    date.setDate(baseDate.getDate() + offset);

    const morningStart = new Date(date);
    morningStart.setHours(9, 0, 0, 0);
    const morningEnd = new Date(date);
    morningEnd.setHours(12, 0, 0, 0);

    const afternoonStart = new Date(date);
    afternoonStart.setHours(13, 0, 0, 0);
    const afternoonEnd = new Date(date);
    afternoonEnd.setHours(17, 0, 0, 0);

    return [
      { date, startAt: morningStart, endAt: morningEnd },
      { date, startAt: afternoonStart, endAt: afternoonEnd },
    ];
  });

  for (const slot of slots) {
    await prisma.capacitySlot.upsert({
      where: {
        serviceZoneId_date_serviceType_startAt_endAt: {
          serviceZoneId: zone.id,
          date: slot.date,
          serviceType: "AC_STANDARD_INSTALL",
          startAt: slot.startAt,
          endAt: slot.endAt,
        },
      },
      update: {},
      create: {
        serviceZoneId: zone.id,
        date: slot.date,
        startAt: slot.startAt,
        endAt: slot.endAt,
        serviceType: "AC_STANDARD_INSTALL",
        capacityTotal: 8,
      },
    });
  }

  console.log(`✅ Seed 完成 partner=${partner.id} store=${store.id} zone=${zone.id} sku=${sku.id}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
