import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { handleError, readJson, requireAdmin } from "@/lib/api";
import { listCategories } from "@/lib/queries";
import { nameKey } from "@/lib/normalize";
import { idsSchema, nameSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const { ids } = idsSchema.parse(await readJson(request));
    const found = await db.category.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    });
    const categoryIds = found.map((c) => c.id);

    // Deletes the categories together with their brands, products and stock history.
    await db.$transaction([
      db.stockAdjustment.deleteMany({
        where: { product: { brand: { categoryId: { in: categoryIds } } } },
      }),
      db.product.deleteMany({ where: { brand: { categoryId: { in: categoryIds } } } }),
      db.brand.deleteMany({ where: { categoryId: { in: categoryIds } } }),
      db.category.deleteMany({ where: { id: { in: categoryIds } } }),
    ]);
    return NextResponse.json({ deleted: categoryIds.length });
  } catch (error) {
    return handleError(error);
  }
}

export async function GET() {
  try {
    return NextResponse.json({ categories: await listCategories() });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const { name } = nameSchema("Category name").parse(await readJson(request));
    const category = await db.category.create({
      data: { name, nameKey: nameKey(name) },
      select: { id: true, name: true },
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return handleError(error, "A category with this name already exists");
  }
}
