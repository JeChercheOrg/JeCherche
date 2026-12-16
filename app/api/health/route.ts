import { createClient } from "@supabase/supabase-js";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("Missing database configuration");

    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await supabase
      .from("categories")
      .select("id")
      .limit(1)
      .abortSignal(AbortSignal.timeout(4000));

    if (error) throw error;
    return Response.json({ status: "ok", database: "ok" }, { headers });
  } catch {
    return Response.json(
      { status: "unavailable", database: "unavailable" },
      { status: 503, headers }
    );
  }
}
