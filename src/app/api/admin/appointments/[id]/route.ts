import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { dataStore } from "@/lib/data";
import { appointmentStatusSchema } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = appointmentStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const updated = await dataStore.updateAppointmentStatus(id, parsed.data.status);
  if (!updated) {
    return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
  }

  revalidatePath("/admin");
  return NextResponse.json({ appointment: updated });
}
