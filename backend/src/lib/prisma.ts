import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

// Create PostgreSQL adapter using our DATABASE_URL.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

// Initialize Prisma Client.
export const prisma = new PrismaClient({
  adapter,
});
