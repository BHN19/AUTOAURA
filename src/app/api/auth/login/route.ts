import { NextResponse } from "next/server";
import { ApiError, handleError, readJson } from "@/lib/api";
import { createSession, verifyCredentials } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { username, password } = loginSchema.parse(await readJson(request));
    const admin = await verifyCredentials(username, password);
    if (!admin) throw new ApiError(401, "Invalid username or password");
    await createSession(admin);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
