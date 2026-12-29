import "server-only";
import { db } from "@/lib/db";

type CategoryRow = {
  id: string;
  name: string;
  brandCount: number;
  productCount: number;
  units: number;
  outOfStock: number;
};

export async function listCategories() {
  return db.$queryRaw<CategoryRow[]>`
    SELECT c."id", c."name",
      COUNT(DISTINCT b."id")::int AS "brandCount",
      COUNT(p."id")::int AS "productCount",
      COALESCE(SUM(p."quantity"), 0)::int AS "units",
      (COUNT(p."id") FILTER (WHERE p."quantity" = 0))::int AS "outOfStock"
    FROM "Category" c
    LEFT JOIN "Brand" b ON b."categoryId" = c."id"
    LEFT JOIN "Product" p ON p."brandId" = b."id"
    GROUP BY c."id"
    ORDER BY c."seq"
  `;
}

type BrandRow = {
  id: string;
  name: string;
  productCount: number;
  units: number;
  outOfStock: number;
};

export async function getCategoryWithBrands(categoryId: string) {
  const category = await db.category.findUnique({
    where: { id: categoryId },
    select: { id: true, name: true },
  });
  if (!category) return null;

  const brands = await db.$queryRaw<BrandRow[]>`
    SELECT b."id", b."name",
      COUNT(p."id")::int AS "productCount",
      COALESCE(SUM(p."quantity"), 0)::int AS "units",
      (COUNT(p."id") FILTER (WHERE p."quantity" = 0))::int AS "outOfStock"
    FROM "Brand" b
    LEFT JOIN "Product" p ON p."brandId" = b."id"
    WHERE b."categoryId" = ${categoryId}
    GROUP BY b."id"
    ORDER BY b."seq"
  `;

  return { ...category, brands };
}

export async function getBrandWithProducts(categoryId: string, brandId: string) {
  return db.brand.findFirst({
    where: { id: brandId, categoryId },
    select: {
      id: true,
      name: true,
      category: { select: { id: true, name: true } },
      products: {
        orderBy: { seq: "asc" },
        select: { id: true, name: true, quantity: true, updatedAt: true },
      },
    },
  });
}

export type OverviewRow = {
  categoryId: string;
  category: string;
  brandId: string;
  brand: string;
  inStock: number;
  outOfStock: number;
  units: number;
  outNames: string[];
  lastUpdated: Date | null;
};

// One row per category + brand with live counts, straight from PostgreSQL.
export async function getOverview() {
  return db.$queryRaw<OverviewRow[]>`
    SELECT c."id" AS "categoryId", c."name" AS "category",
      b."id" AS "brandId", b."name" AS "brand",
      (COUNT(p."id") FILTER (WHERE p."quantity" > 0))::int AS "inStock",
      (COUNT(p."id") FILTER (WHERE p."quantity" = 0))::int AS "outOfStock",
      COALESCE(SUM(p."quantity"), 0)::int AS "units",
      COALESCE(ARRAY_AGG(p."name" ORDER BY p."seq") FILTER (WHERE p."quantity" = 0), ARRAY[]::text[]) AS "outNames",
      MAX(p."updatedAt") AS "lastUpdated"
    FROM "Brand" b
    JOIN "Category" c ON c."id" = b."categoryId"
    LEFT JOIN "Product" p ON p."brandId" = b."id"
    GROUP BY c."id", c."seq", b."id", b."seq"
    ORDER BY c."seq", b."seq"
  `;
}
