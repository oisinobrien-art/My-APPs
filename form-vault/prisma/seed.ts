import { seedDemoAccount } from "../src/lib/demo/seedDemoAccount";
import { prisma } from "../src/lib/db";

async function main() {
  const userId = await seedDemoAccount();
  console.log(`Seeded demo account (User ${userId}). Run the app and hit /api/demo/login to sign in as it.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
