import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { dataStore } from "@/lib/data";
import { stylistSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id, ...rest } = body as Record<string, unknown>;
  const parsed = stylistSchema.safeParse(rest);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid stylist data." },
      { status: 400 }
    );
  }

  const saved = await dataStore.upsertStylist(
    { ...parsed.data, photoUrl: parsed.data.photoUrl ?? null },
    typeof id === "string" && id ? id : undefined
  );
  revalidatePath("/", "layout");
  return NextResponse.json({ stylist: saved });
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  await dataStore.deleteStylist(id);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
