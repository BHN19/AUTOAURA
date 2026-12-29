import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ApiError, handleError, readJson, requireAdmin } from "@/lib/api";
import { addStockSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ productId: string }> },
) {
  try {
    const session = await requireAdmin();
    const { productId } = await params;
    const { quantity } = addStockSchema.parse(await readJson(request));

    // One atomic statement: the count only ever grows and concurrent updates are never lost.
    const rows = await db.$queryRaw<{ id: string; name: string; quantity: number }[]>`
      WITH updated AS (
        UPDATE "Product"
        SET "quantity" = "quantity" + ${quantity}, "updatedAt" = now()
        WHERE "id" = ${productId}
        RETURNING "id", "name", "quantity"
      ), logged AS (
        INSERT INTO "StockAdjustment" ("id", "productId", "adminId", "added", "previousQty", "newQty")
        SELECT gen_random_uuid()::text, "id", ${session.adminId}, ${quantity}, "quantity" - ${quantity}, "quantity"
        FROM updated
      )
      SELECT "id", "name", "quantity" FROM updated
    `;
    const result = rows[0];
    if (!result) throw new ApiError(404, "Product not found");

    return NextResponse.json({
      product: result,
      previousQuantity: result.quantity - quantity,
      added: quantity,
    });
  } catch (error) {
    if (error instanceof Error && /out of range/i.test(error.message)) {
      return handleError(new ApiError(400, "Resulting count is too large"));
    }
    return handleError(error);
  }
}
