import { PrismaClient, Role } from '@prisma/client';
import { hashPassword } from '../src/auth/password';
import { loadDemoData } from '../src/db/demoLoader';
import { assertSeedIsAllowed } from '../src/db/seedSafety';

const prisma = new PrismaClient();

const DEMO_USER = {
  name: 'Demo Owner',
  email: 'demo@tilltally.local',
  password: 'DemoPass123!',
};

const DEMO_BUSINESS = {
  name: 'Auckland Demo Retail',
  industry: 'Retail',
  city: 'Auckland',
};

async function main() {
  assertSeedIsAllowed();

  // Generated relative to today so dashboards, risk rules and weekly reports always have data.
  const businessId = await resetDemoBusiness();
  const loaded = await loadDemoData(prisma, businessId);

  console.info(
    `Seeded ${DEMO_BUSINESS.name} for ${DEMO_USER.email}: ` +
      `${loaded.products} products, ${loaded.orders} orders`,
  );
  console.info(`Demo password: ${DEMO_USER.password}`);
}

async function resetDemoBusiness(): Promise<string> {
  const passwordHash = await hashPassword(DEMO_USER.password);
  const user = await prisma.user.upsert({
    where: { email: DEMO_USER.email },
    update: { name: DEMO_USER.name, passwordHash, emailVerifiedAt: new Date() },
    create: {
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      passwordHash,
      emailVerifiedAt: new Date(),
    },
  });

  await prisma.business.deleteMany({ where: { ownerId: user.id, name: DEMO_BUSINESS.name } });

  const business = await prisma.business.create({
    data: {
      ownerId: user.id,
      ...DEMO_BUSINESS,
      members: { create: { userId: user.id, role: Role.OWNER } },
    },
  });

  return business.id;
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
