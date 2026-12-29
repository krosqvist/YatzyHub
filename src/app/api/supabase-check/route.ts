import { NextResponse } from "next/server";
import { supabaseEnv } from "@/lib/env";

export async function GET() {
  const { url, key } = supabaseEnv();
  if (!url || !key) {
    return NextResponse.json(
      { connected: false, message: "Missing environment variables." },
      { status: 500 },
    );
  }

  try {
    const response = await fetch(`${url}/auth/v1/health`, {
      headers: {
        apikey: key,
      },
      cache: "no-store",
    });

    return NextResponse.json({
      connected: response.ok,
      status: response.status,
      message: response.ok
        ? "Successfully connected to Supabase!"
        : "Supabase responded, but authentication failed.",
    });
  } catch {
    return NextResponse.json(
      {
        connected: false,
        message: "Could not reach Supabase.",
      },
      { status: 502 },
    );
  }
}
