import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { getCookie, setCookie, setResponseHeader } from "@tanstack/react-start/server";
export function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}
export async function readRegion() {
  setResponseHeader("Cache-Control", "private, no-store");
  const id = getCookie("pace360-visitor");
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return "Mundo";
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const result = await supabaseAdmin
    .from("visitor_preferences")
    .select("region")
    .eq("id", id)
    .maybeSingle();
  if (result.error) throw new Error("Não foi possível carregar sua região.");
  return result.data?.region ?? "Mundo";
}
export async function writeRegion(region: string) {
  setResponseHeader("Cache-Control", "private, no-store");
  const current = getCookie("pace360-visitor");
  const id = current && /^[0-9a-f-]{36}$/i.test(current) ? current : crypto.randomUUID();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const result = await supabaseAdmin
    .from("visitor_preferences")
    .upsert({ id, region, updated_at: new Date().toISOString() });
  if (result.error) throw new Error("Não foi possível salvar sua região.");
  setCookie("pace360-visitor", id, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    maxAge: 31536000,
  });
  return region;
}
