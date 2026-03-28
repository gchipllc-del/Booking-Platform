import { PrismaClient, OrgType, OrgRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create a test organization
  const org = await prisma.organization.upsert({
    where: { id: "seed-org-001" },
    update: {},
    create: {
      id: "seed-org-001",
      name: "Demo Agency",
      type: OrgType.AGENCY,
      subscriptionPlan: "free",
    },
  });

  // Create test users
  const owner = await prisma.user.upsert({
    where: { email: "owner@demo.com" },
    update: {},
    create: {
      id: "seed-user-001",
      externalAuthId: "clerk_seed_owner",
      email: "owner@demo.com",
      name: "Alex Rivera",
    },
  });

  const agent = await prisma.user.upsert({
    where: { email: "agent@demo.com" },
    update: {},
    create: {
      id: "seed-user-002",
      externalAuthId: "clerk_seed_agent",
      email: "agent@demo.com",
      name: "Jordan Lee",
    },
  });

  const finance = await prisma.user.upsert({
    where: { email: "finance@demo.com" },
    update: {},
    create: {
      id: "seed-user-003",
      externalAuthId: "clerk_seed_finance",
      email: "finance@demo.com",
      name: "Sam Taylor",
    },
  });

  // Create memberships
  const memberships = [
    { userId: owner.id, orgId: org.id, role: OrgRole.OWNER },
    { userId: agent.id, orgId: org.id, role: OrgRole.BOOKING_AGENT },
    { userId: finance.id, orgId: org.id, role: OrgRole.FINANCE },
  ];

  for (const m of memberships) {
    await prisma.membership.upsert({
      where: { userId_orgId: { userId: m.userId, orgId: m.orgId } },
      update: { role: m.role },
      create: m,
    });
  }

  // Create an audit log entry for org creation
  await prisma.auditLog.create({
    data: {
      actorId: owner.id,
      orgId: org.id,
      entityType: "Organization",
      entityId: org.id,
      action: "created",
      metadata: { source: "seed" },
    },
  });

  console.log("Seed complete:");
  console.log(`  Organization: ${org.name} (${org.id})`);
  console.log(`  Owner: ${owner.name} (${owner.email})`);
  console.log(`  Agent: ${agent.name} (${agent.email})`);
  console.log(`  Finance: ${finance.name} (${finance.email})`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
