import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ApiError, handleError, readJson, requireAdmin } from "@/lib/api";
import { nameKey } from "@/lib/normalize";
import { idsSchema, nameSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ categoryId: string }> },
) {
  try {
    await requireAdmin();
    const { categoryId } = await params;
    const { ids } = idsSchema.parse(await readJson(request));
    const found = await db.brand.findMany({
      where: { id: { in: ids }, categoryId },
      select: { id: true },
    });
    const brandIds = found.map((b) => b.id);

    // Deletes the brands together with their products and stock history.
    await db.$transaction([
      db.stockAdjustment.deleteMany({ where: { product: { brandId: { in: brandIds } } } }),
      db.product.deleteMany({ where: { brandId: { in: brandIds } } }),
      db.brand.deleteMany({ where: { id: { in: brandIds } } }),
    ]);
    return NextResponse.json({ deleted: brandIds.length });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ categoryId: string }> },
) {
  try {
    await requireAdmin();
    const { categoryId } = await params;
    const { name } = nameSchema("Brand name").parse(await readJson(request));

    const category = await db.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    });
    if (!category) throw new ApiError(404, "Category not found");

    const brand = await db.brand.create({
      data: { categoryId, name, nameKey: nameKey(name) },
      select: { id: true, name: true },
    });
    return NextResponse.json({ brand }, { status: 201 });
  } catch (error) {
    return handleError(error, "This brand already exists in this category");
  }
}
