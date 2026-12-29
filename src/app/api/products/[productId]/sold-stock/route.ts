import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ApiError, handleError, readJson, requireAdmin } from "@/lib/api";
import { soldStockSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ productId: string }> },
) {
  try {
    const session = await requireAdmin();
    const { productId } = await params;
    const { quantity } = soldStockSchema.parse(await readJson(request));

    // One atomic statement: the count never goes below zero, even with concurrent updates.
    const rows = await db.$queryRaw<{ id: string; name: string; quantity: number }[]>`
      WITH updated AS (
        UPDATE "Product"
        SET "quantity" = "quantity" - ${quantity}::int, "updatedAt" = now()
        WHERE "id" = ${productId} AND "quantity" >= ${quantity}::int
        RETURNING "id", "name", "quantity"
      ), logged AS (
        INSERT INTO "StockAdjustment" ("id", "productId", "adminId", "added", "previousQty", "newQty")
        SELECT gen_random_uuid()::text, "id", ${session.adminId}, 0 - ${quantity}::int, "quantity" + ${quantity}::int, "quantity"
        FROM updated
      )
      SELECT "id", "name", "quantity" FROM updated
    `;
    const result = rows[0];

    if (!result) {
      const product = await db.product.findUnique({
        where: { id: productId },
        select: { quantity: true },
      });
      if (!product) throw new ApiError(404, "Product not found");
      throw new ApiError(409, `Only ${product.quantity} available, cannot sell ${quantity}`);
    }

    return NextResponse.json({
      product: result,
      previousQuantity: result.quantity + quantity,
      sold: quantity,
    });
  } catch (error) {
    return handleError(error);
  }
}
