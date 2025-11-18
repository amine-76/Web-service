//On va créer une instance de ce client pour pouvoir faire des requêtes
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // --- Utilisateurs ---

  // 1 agent
  const mdpAgent = await bcrypt.hash("agent123", 10);
  const agent = await prisma.user.create({
    data: {
      name: "Alice Agent",
      email: "alice.agent@test.com",
      password: mdpAgent,
      role: "AGENT",
    },
  });

  // 1 client
  const mdpClient = await bcrypt.hash("client123", 10);
  await prisma.user.create({
    data: {
      name: "Bob Client",
      email: "bob.client@test.com",
      password: mdpClient,
      role: "CLIENT",
    },
  });

  // 1 annonce + 1 photo
  await prisma.annonce.create({
    data: {
      titre: "Appartement T2 lumineux",
      description: "Appartement proche du centre-ville",
      type: "LOCATION",
      statutPub: "PUBLIEE",
      statutBien: "DISPONIBLE",
      prix: 950.0,
      dateDispo: new Date(),
      authorId: agent.id,
      photos: {
        create: [
          { url: "https://prod-saint-gobain-fr.content.saint-gobain.io/sites/saint-gobain.fr/files/2020-10/moderniser-appartement-la-maison-saint-gobain.jpg" },
        ],
      },
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 