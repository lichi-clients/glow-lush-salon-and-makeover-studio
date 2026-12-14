import { NextResponse, type NextRequest } from "next/server";
import {
  createDemoSessionToken,
  DEMO_COOKIE_NAME,
  verifyDemoCredentials,
} from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/utils";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = (await request.json()) as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }
      return NextResponse.json({ ok: true, mode: "supabase" });
    }

    if (!verifyDemoCredentials(email, password)) {
      return NextResponse.json(
        { error: "Invalid demo admin credentials." },
        { status: 401 }
      );
    }

    const token = createDemoSessionToken(email.trim());
    const response = NextResponse.json({ ok: true, mode: "demo" });
    response.cookies.set(DEMO_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
