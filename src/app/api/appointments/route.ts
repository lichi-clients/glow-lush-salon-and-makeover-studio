import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { appointmentCreateSchema } from "@/lib/validation";
import { dataStore } from "@/lib/data";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local-client";

    const rate = checkRateLimit(`book:${ip}`, 8, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${rate.retryAfterSec} seconds or message us directly on WhatsApp.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = appointmentCreateSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid booking details.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    // Honeypot triggered silently
    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    const appointment = await dataStore.createAppointment({
      serviceId: parsed.data.serviceId,
      stylistId: parsed.data.stylistId || null,
      preferredDate: parsed.data.preferredDate,
      preferredTime: parsed.data.preferredTime,
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      notes: parsed.data.notes,
    });

    revalidatePath("/admin");
    return NextResponse.json({ appointment }, { status: 201 });
  } catch (err) {
    console.error("Appointment creation failed:", err);
    return NextResponse.json(
      { error: "Unable to save appointment right now. Please WhatsApp or call us." },
      { status: 500 }
    );
  }
}
