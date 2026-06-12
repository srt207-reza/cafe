require("dotenv").config({ path: ".env.local" });
const { PrismaClient } = require("../lib/generated/prisma");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient({
  adapter: new PrismaPg(new Pool({ connectionString: process.env.DATABASE_URL })),
});

async function main() {
  const username = process.argv[2] || "admin";
  const password = process.argv[3] || "admin123";
  const hash = await bcrypt.hash(password, 10);
  const admin = await prisma.admin.upsert({
    where: { username },
    update: { password: hash },
    create: { username, password: hash },
  });
  console.log("Admin ready ->", admin.username, "| password:", password);
}

main().finally(() => prisma.$disconnect());