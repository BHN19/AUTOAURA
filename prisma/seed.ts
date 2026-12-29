import { config } from "dotenv";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { nameKey } from "../src/lib/normalize";

config({ path: ".env.local" });
config();

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) throw new Error("DIRECT_URL or DATABASE_URL is required.");

const expected = process.env.EXPECTED_NEON_ENDPOINT;
const endpoint = new URL(connectionString).hostname.split(".")[0].replace(/-pooler$/, "");
if (!expected || endpoint !== expected) {
  throw new Error(`Connected endpoint "${endpoint}" does not match EXPECTED_NEON_ENDPOINT.`);
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const CATEGORIES = [
  "Fog Light 2 Inch",
  "Fog Light 3 Inch",
  "Android",
  "Android Pannel",
  "Fog Bracket",
  "Speakers",
  "Horn",
  "Camera",
  "Sub Woofer",
  "Ampelifer",
  "Wiring Kit",
  "Amp kit",
];

const FOG_2_BRANDS = ["IPH", "AES", "BLAUPUN KT", "GPNE", "GPNE SONIC"];
const IPH_PRODUCTS = ["M617", "M6200", "M6282", "M680", "M6820"];

async function main() {
  // Insert in order, skipping anything that already exists. Existing rows are never modified.
  for (const name of CATEGORIES) {
    await db.category.upsert({
      where: { nameKey: nameKey(name) },
      update: {},
      create: { name, nameKey: nameKey(name) },
    });
  }

  const fog2 = await db.category.findUniqueOrThrow({
    where: { nameKey: nameKey("Fog Light 2 Inch") },
  });

  for (const name of FOG_2_BRANDS) {
    await db.brand.upsert({
      where: { categoryId_nameKey: { categoryId: fog2.id, nameKey: nameKey(name) } },
      update: {},
      create: { categoryId: fog2.id, name, nameKey: nameKey(name) },
    });
  }

  const iph = await db.brand.findUniqueOrThrow({
    where: { categoryId_nameKey: { categoryId: fog2.id, nameKey: nameKey("IPH") } },
  });

  for (const name of IPH_PRODUCTS) {
    await db.product.upsert({
      where: { brandId_nameKey: { brandId: iph.id, nameKey: nameKey(name) } },
      update: {},
      create: { brandId: iph.id, name, nameKey: nameKey(name), quantity: 0 },
    });
  }

  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (username && password) {
    const existing = await db.admin.findFirst({
      where: { username: { equals: username, mode: "insensitive" } },
    });
    if (!existing) {
      await db.admin.create({
        data: { username, passwordHash: await bcrypt.hash(password, 12) },
      });
      console.log(`Created admin ${username}`);
    } else {
      console.log(`Admin ${username} already exists; password left unchanged`);
    }
  } else {
    console.log("ADMIN_USERNAME / ADMIN_PASSWORD not set; skipped admin creation");
  }

  console.log("Seed complete");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
