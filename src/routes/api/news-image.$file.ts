import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/api/news-image/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^[0-9a-f-]{36}\.(png|jpeg|webp)$/.test(params.file))
          return new Response("Not found", { status: 404 });
        const { publicClient } = await import("@/lib/portal.server");
        const path = `/api/news-image/${params.file}`;
        const { data, error } = await publicClient()
          .from("news")
          .select("id")
          .eq("image_url", path)
          .eq("published", true)
          .limit(1);
        if (error || !data?.length) return new Response("Not found", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const result = await supabaseAdmin.storage.from("news-images").download(params.file);
        if (result.error || !result.data) return new Response("Not found", { status: 404 });
        return new Response(result.data, {
          headers: {
            "content-type": result.data.type,
            "cache-control": "public,max-age=300",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
