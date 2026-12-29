import { NextResponse } from "next/server";
import { ApiError, handleError } from "@/lib/api";
import { getCategoryWithBrands } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ categoryId: string }> },
) {
  try {
    const { categoryId } = await params;
    const category = await getCategoryWithBrands(categoryId);
    if (!category) throw new ApiError(404, "Category not found");
    return NextResponse.json({ category });
  } catch (error) {
    return handleError(error);
  }
}
