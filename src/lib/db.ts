import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Guard against accidentally pointing the app at a different Neon branch/compute.
function assertExpectedEndpoint(connectionString: string) {
  const expected = process.env.EXPECTED_NEON_ENDPOINT;
  if (!expected) {
    throw new Error("EXPECTED_NEON_ENDPOINT is not set. Refusing to connect.");
  }
  const host = new URL(connectionString).hostname;
  const endpoint = host.split(".")[0].replace(/-pooler$/, "");
  if (endpoint !== expected) {
    throw new Error(
      `DATABASE_URL points to endpoint "${endpoint}" but "${expected}" (branch br-gentle-credit-blwt7q25) is expected.`,
    );
  }
}

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set.");
  assertExpectedEndpoint(connectionString);
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
