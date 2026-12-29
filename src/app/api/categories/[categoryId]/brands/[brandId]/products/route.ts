import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ApiError, handleError, readJson, requireAdmin } from "@/lib/api";
import { nameKey } from "@/lib/normalize";
import { idsSchema, nameSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ categoryId: string; brandId: string }> },
) {
  try {
    await requireAdmin();
    const { categoryId, brandId } = await params;
    const { ids } = idsSchema.parse(await readJson(request));
    const found = await db.product.findMany({
      where: { id: { in: ids }, brand: { id: brandId, categoryId } },
      select: { id: true },
    });
    const productIds = found.map((p) => p.id);

    await db.$transaction([
      db.stockAdjustment.deleteMany({ where: { productId: { in: productIds } } }),
      db.product.deleteMany({ where: { id: { in: productIds } } }),
    ]);
    return NextResponse.json({ deleted: productIds.length });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ categoryId: string; brandId: string }> },
) {
  try {
    await requireAdmin();
    const { categoryId, brandId } = await params;
    const { name } = nameSchema("Product name").parse(await readJson(request));

    const brand = await db.brand.findFirst({
      where: { id: brandId, categoryId },
      select: { id: true },
    });
    if (!brand) throw new ApiError(404, "Brand not found in this category");

    const product = await db.product.create({
      data: { brandId, name, nameKey: nameKey(name), quantity: 0 },
      select: { id: true, name: true, quantity: true },
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return handleError(error, "This product already exists for this brand");
  }
}
