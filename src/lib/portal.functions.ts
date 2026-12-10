import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { notFound } from "@tanstack/react-router";
export const getPortal = createServerFn({ method: "GET" }).handler(async () => {
  const { publicClient } = await import("./portal.server");
  const client = publicClient();
  const [news, events, categories] = await Promise.all([
    client
      .from("news")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .limit(100),
    client
      .from("events")
      .select("*")
      .gte("event_date", new Date().toISOString().slice(0, 10))
      .order("event_date")
      .limit(100),
    client.from("categories").select("*"),
  ]);
  if (news.error || events.error || categories.error)
    throw new Error("Não foi possível carregar o conteúdo. Tente novamente.");
  return { news: news.data ?? [], events: events.data ?? [], categories: categories.data ?? [] };
});
const idSchema = z.object({ id: z.string().uuid() });
export const getArticle = createServerFn({ method: "GET" })
  .inputValidator(idSchema)
  .handler(async ({ data }) => {
    const { publicClient } = await import("./portal.server");
    const result = await publicClient()
      .from("news")
      .select("*")
      .eq("id", data.id)
      .eq("published", true)
      .maybeSingle();
    if (result.error) throw new Error("Não foi possível carregar a notícia.");
    if (!result.data) throw notFound();
    return result.data;
  });
export const getEvent = createServerFn({ method: "GET" })
  .inputValidator(idSchema)
  .handler(async ({ data }) => {
    const { publicClient } = await import("./portal.server");
    const result = await publicClient().from("events").select("*").eq("id", data.id).maybeSingle();
    if (result.error) throw new Error("Não foi possível carregar o evento.");
    if (!result.data) throw notFound();
    return result.data;
  });
export const getRegion = createServerFn({ method: "GET" }).handler(async () => {
  const { readRegion } = await import("./portal.server");
  return readRegion();
});
export const saveRegion = createServerFn({ method: "POST" })
  .inputValidator(z.object({ region: z.string().min(1).max(100) }))
  .handler(async ({ data }) => {
    const { writeRegion } = await import("./portal.server");
    return writeRegion(data.region);
  });
export const getAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Esta conta não tem acesso administrativo.");
    const [news, events, categories] = await Promise.all([
      context.supabase
        .from("news")
        .select("*")
        .order("published_at", { ascending: false })
        .limit(100),
      context.supabase.from("events").select("*").order("event_date").limit(100),
      context.supabase.from("categories").select("*"),
    ]);
    if (news.error || events.error || categories.error)
      throw new Error("Não foi possível carregar o painel.");
    const sources = await context.supabase.from("news_sources").select("*").limit(100);
    if (sources.error) throw new Error("Não foi possível carregar as fontes.");
    return {
      news: news.data ?? [],
      events: events.data ?? [],
      categories: categories.data ?? [],
      sources: sources.data ?? [],
    };
  });
const url = z
  .string()
  .max(2000)
  .refine((v) => !v || /^https?:\/\//.test(v), "Use um endereço http ou https.");
const newsSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(5).max(250),
  summary: z.string().max(600),
  body: z.string().min(10).max(50000),
  category_id: z.string().min(1),
  region: z.string().min(1),
  country: z.string(),
  state: z.string(),
  city: z.string(),
  source: z.string().min(1),
  source_url: url,
  image_url: z
    .string()
    .max(2000)
    .refine(
      (v) =>
        !v ||
        /^https?:\/\//.test(v) ||
        /^\/api\/news-image\/[0-9a-f-]{36}\.(png|jpeg|webp)$/.test(v),
    ),
  published_at: z.string().min(1),
  featured: z.boolean(),
  published: z.boolean(),
  is_demo: z.boolean(),
});
export const saveNews = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(newsSchema)
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Acesso não autorizado.");
    if (!data.is_demo && !data.source_url)
      throw new Error("Notícias reais precisam do link da fonte original.");
    const { id, ...values } = data;
    const row = { ...values, source_url: values.source_url || null };
    const result = id
      ? await context.supabase.from("news").update(row).eq("id", id)
      : await context.supabase.from("news").insert(row);
    if (result.error)
      throw new Error(
        "Não foi possível salvar. Verifique os campos e se a fonte já foi cadastrada.",
      );
    return { ok: true };
  });
export const saveEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid().optional(),
      name: z.string().min(5),
      description: z.string().min(10),
      category_id: z.string().min(1),
      event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      country: z.string().min(1),
      state: z.string(),
      city: z.string().min(1),
      official_url: url,
      is_demo: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Acesso não autorizado.");
    const { id, ...values } = data;
    const row = { ...values, official_url: values.official_url || null };
    const result = id
      ? await context.supabase.from("events").update(row).eq("id", id)
      : await context.supabase.from("events").insert(row);
    if (result.error) throw new Error("Não foi possível salvar o evento.");
    return { ok: true };
  });
export const deleteContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), kind: z.enum(["news", "events"]) }))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Acesso não autorizado.");
    const result = await context.supabase.from(data.kind).delete().eq("id", data.id);
    if (result.error) throw new Error("Não foi possível excluir.");
    return { ok: true };
  });
export const renameCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string(), name: z.string().min(2).max(60) }))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Acesso não autorizado.");
    const result = await context.supabase
      .from("categories")
      .update({ name: data.name })
      .eq("id", data.id);
    if (result.error) throw new Error("Não foi possível salvar a categoria.");
    return { ok: true };
  });

export const saveSource = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      name: z.string().min(2).max(100),
      kind: z.enum(["rss", "api"]),
      url: z
        .string()
        .url()
        .max(2000)
        .refine((v) => v.startsWith("https://")),
      default_category: z.string(),
      default_region: z.string(),
    }),
  )
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Acesso não autorizado.");
    const result = await context.supabase
      .from("news_sources")
      .insert({ ...data, default_category: data.default_category || null, enabled: false });
    if (result.error)
      throw new Error("Não foi possível cadastrar. Confira se o endereço já existe.");
    return { ok: true };
  });
export const deleteSource = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idSchema)
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Acesso não autorizado.");
    const result = await context.supabase.from("news_sources").delete().eq("id", data.id);
    if (result.error) throw new Error("Não foi possível excluir a fonte.");
    return { ok: true };
  });
