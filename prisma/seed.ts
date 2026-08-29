import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const agency = await prisma.agency.upsert({
    where: { slug: "ivoire-immo" },
    update: {},
    create: {
      name: "Ivoire Immo",
      slug: "ivoire-immo",
      city: "Abidjan",
      phone: "+225 07 07 12 34 56",
      address: "Cocody, Riviera 2, Abidjan",
    },
  });

  const otherAgency = await prisma.agency.upsert({
    where: { slug: "cocody-habitat" },
    update: {},
    create: { name: "Cocody Habitat", slug: "cocody-habitat", city: "Abidjan" },
  });

  await prisma.user.upsert({
    where: { email: "owner@ivoire-immo.ci" },
    update: {},
    create: {
      tenantId: agency.id,
      name: "Awa Koffi",
      email: "owner@ivoire-immo.ci",
      passwordHash,
      role: "owner",
    },
  });
  await prisma.user.upsert({
    where: { email: "agent@ivoire-immo.ci" },
    update: {},
    create: {
      tenantId: agency.id,
      name: "Yao N'Guessan",
      email: "agent@ivoire-immo.ci",
      passwordHash,
      role: "agent",
    },
  });
  await prisma.user.upsert({
    where: { email: "comptable@ivoire-immo.ci" },
    update: {},
    create: {
      tenantId: agency.id,
      name: "Fatou Diabaté",
      email: "comptable@ivoire-immo.ci",
      passwordHash,
      role: "comptable",
    },
  });
  // A second agency's owner, to prove tenant isolation manually if needed.
  await prisma.user.upsert({
    where: { email: "owner@cocody-habitat.ci" },
    update: {},
    create: {
      tenantId: otherAgency.id,
      name: "Ibrahim Traoré",
      email: "owner@cocody-habitat.ci",
      passwordHash,
      role: "owner",
    },
  });

  const existingProperty = await prisma.property.findFirst({ where: { tenantId: agency.id } });
  const property =
    existingProperty ??
    (await prisma.property.create({
      data: {
        tenantId: agency.id,
        title: "Appartement 3 pièces - Riviera Palmeraie",
        type: "appartement",
        transactionType: "location",
        city: "Abidjan",
        neighborhood: "Riviera Palmeraie",
        address: "Rue des Jardins, Riviera Palmeraie",
        price: 250000,
        rooms: 3,
        bedrooms: 2,
        bathrooms: 1,
        surface: 85,
        furnished: true,
        description: "Bel appartement lumineux, proche des commerces, sécurisé, avec parking.",
        amenities: ["Parking", "Sécurité 24h/24", "Climatisation"],
        status: "loue",
        lat: 5.3599,
        lng: -3.9645,
      },
    }));

  if (property.lat == null || property.lng == null) {
    await prisma.property.update({ where: { id: property.id }, data: { lat: 5.3599, lng: -3.9645 } });
  }

  const existingPhoto = await prisma.propertyPhoto.findFirst({ where: { propertyId: property.id } });
  if (!existingPhoto) {
    await prisma.propertyPhoto.create({
      data: {
        tenantId: agency.id,
        propertyId: property.id,
        url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
      },
    });
  }

  const locataire =
    (await prisma.locataire.findFirst({ where: { tenantId: agency.id } })) ??
    (await prisma.locataire.create({
      data: {
        tenantId: agency.id,
        name: "Marie Kouassi",
        phone: "+225 05 12 34 56 78",
        email: "marie.kouassi@example.com",
      },
    }));

  let lease = await prisma.lease.findFirst({ where: { tenantId: agency.id, propertyId: property.id } });
  if (!lease) {
    lease = await prisma.lease.create({
      data: {
        tenantId: agency.id,
        locataireId: locataire.id,
        propertyId: property.id,
        rentAmount: 250000,
        dueDay: 5,
        startDate: new Date(new Date().getFullYear(), new Date().getMonth() - 6, 5),
        status: "actif",
      },
    });
  }

  const thisMonth = new Date();
  const dueDate = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 5);
  const existingPayment = await prisma.payment.findFirst({ where: { tenantId: agency.id, leaseId: lease.id, dueDate } });
  if (!existingPayment) {
    await prisma.payment.create({
      data: {
        tenantId: agency.id,
        leaseId: lease.id,
        amount: 250000,
        dueDate,
        status: dueDate < new Date() ? "retard" : "attendu",
      },
    });
  }

  const lastMonth = new Date(thisMonth.getFullYear(), thisMonth.getMonth() - 1, 5);
  const paidPayment = await prisma.payment.findFirst({ where: { tenantId: agency.id, leaseId: lease.id, dueDate: lastMonth } });
  if (!paidPayment) {
    await prisma.payment.create({
      data: {
        tenantId: agency.id,
        leaseId: lease.id,
        amount: 250000,
        dueDate: lastMonth,
        paidDate: new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 3),
        status: "paye",
        method: "Orange Money",
      },
    });
  }

  const existingTicket = await prisma.ticket.findFirst({ where: { tenantId: agency.id } });
  if (!existingTicket) {
    await prisma.ticket.create({
      data: {
        tenantId: agency.id,
        propertyId: property.id,
        locataireId: locataire.id,
        category: "plomberie",
        title: "Fuite d'eau sous l'évier",
        description: "Il y a une fuite d'eau importante sous l'évier de la cuisine depuis ce matin.",
        priority: "haute",
        aiSuggestedPriority: "haute",
        status: "nouveau",
      },
    });
  }

  const existingConversation = await prisma.conversation.findFirst({ where: { tenantId: agency.id } });
  if (!existingConversation) {
    const conversation = await prisma.conversation.create({
      data: {
        tenantId: agency.id,
        participantName: locataire.name,
        participantContact: locataire.phone,
        kind: "locataire",
      },
    });
    await prisma.message.create({
      data: {
        tenantId: agency.id,
        conversationId: conversation.id,
        senderType: "contact",
        body: "Bonjour, la fuite d'eau sous l'évier n'est toujours pas réparée.",
      },
    });
  }

  const plan = await prisma.subscriptionPlan.upsert({
    where: { id: "plan-standard-mensuel" },
    update: {},
    create: { id: "plan-standard-mensuel", name: "Standard mensuel", priceFcfa: 25000, billingInterval: "mensuel" },
  });

  const now = new Date();
  const inOneMonth = new Date(now);
  inOneMonth.setMonth(inOneMonth.getMonth() + 1);
  const in14Days = new Date(now);
  in14Days.setDate(in14Days.getDate() + 14);

  await prisma.agencySubscription.upsert({
    where: { tenantId: agency.id },
    update: {},
    create: { tenantId: agency.id, planId: plan.id, status: "actif", lastPaymentAt: now, currentPeriodEnd: in14Days },
  });
  await prisma.agencySubscription.upsert({
    where: { tenantId: otherAgency.id },
    update: {},
    create: { tenantId: otherAgency.id, planId: plan.id, status: "essai", trialEndsAt: inOneMonth },
  });

  // totpEnabled stays false — 2FA enrollment is forced on first login (see
  // src/app/super-admin/connexion/actions.ts), never seeded.
  await prisma.superAdminUser.upsert({
    where: { email: "superadmin@nestoria.ci" },
    update: {},
    create: { name: "Admin Plateforme", email: "superadmin@nestoria.ci", passwordHash, totpEnabled: false },
  });

  console.log("Seed OK — comptes de démo (mot de passe: password123):");
  console.log("  owner@ivoire-immo.ci (Propriétaire)");
  console.log("  agent@ivoire-immo.ci (Agent)");
  console.log("  comptable@ivoire-immo.ci (Comptable)");
  console.log("  owner@cocody-habitat.ci (autre agence, pour vérifier l'isolation)");
  console.log("  superadmin@nestoria.ci (Super admin — 2FA à activer à la première connexion)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
