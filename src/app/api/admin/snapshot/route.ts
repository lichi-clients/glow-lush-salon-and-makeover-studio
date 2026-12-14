import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { dataStore } from "@/lib/data";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const snapshot = await dataStore.getAdminSnapshot();
    return NextResponse.json({
      snapshot,
      mode: session.mode,
      email: session.email,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not load admin data.";
    console.error("Admin snapshot request failed:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
