import { queryOptions } from "@tanstack/react-query";
import type { Database } from "@/integrations/supabase/types";
import running from "@/assets/running.asset.json";
import cycling from "@/assets/cycling.asset.json";
import duathlon from "@/assets/duathlon.asset.json";
import triathlon from "@/assets/triathlon.asset.json";
import { getPortal, getArticle, getEvent } from "./portal.functions";
export type News = Database["public"]["Tables"]["news"]["Row"];
export type SportEvent = Database["public"]["Tables"]["events"]["Row"];
export const sports = [
  { id: "corrida", name: "Corrida de Rua", short: "Corrida", image: running.url },
  { id: "ciclismo", name: "Ciclismo", short: "Ciclismo", image: cycling.url },
  { id: "duatlo", name: "Duathlon", short: "Duathlon", image: duathlon.url },
  { id: "triatlo", name: "Triathlon", short: "Triathlon", image: triathlon.url },
];
export const sportName = (id: string) => sports.find((s) => s.id === id)?.name ?? id;
export const imageFor = (news: Pick<News, "image_url" | "category_id">) =>
  news.image_url || sports.find((s) => s.id === news.category_id)?.image || running.url;
export const portalQuery = () =>
  queryOptions({ queryKey: ["portal"], queryFn: () => getPortal(), staleTime: 60_000 });
export const articleQuery = (id: string) =>
  queryOptions({ queryKey: ["article", id], queryFn: () => getArticle({ data: { id } }) });
export const eventQuery = (id: string) =>
  queryOptions({ queryKey: ["event", id], queryFn: () => getEvent({ data: { id } }) });
export function pageHead(
  title: string,
  description = "Corrida de rua, ciclismo, Duathlon e Triathlon. Seu mundo em movimento.",
) {
  return {
    meta: [
      { title: `${title} | PACE360` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | PACE360` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
export const regions = [
  "Mundo",
  "América do Sul",
  "América do Norte",
  "Europa",
  "Ásia",
  "África",
  "Oceania",
  "Brasil",
  "Regiões do Brasil",
];
export const states = [
  "Acre",
  "Alagoas",
  "Amapá",
  "Amazonas",
  "Bahia",
  "Ceará",
  "Distrito Federal",
  "Espírito Santo",
  "Goiás",
  "Maranhão",
  "Mato Grosso",
  "Mato Grosso do Sul",
  "Minas Gerais",
  "Pará",
  "Paraíba",
  "Paraná",
  "Pernambuco",
  "Piauí",
  "Rio de Janeiro",
  "Rio Grande do Norte",
  "Rio Grande do Sul",
  "Rondônia",
  "Roraima",
  "Santa Catarina",
  "São Paulo",
  "Sergipe",
  "Tocantins",
];
export function matchesRegion(
  n: Pick<News, "region" | "country" | "state" | "city">,
  region: string,
) {
  return (
    region === "Mundo" ||
    [n.region, n.country, n.state, n.city].includes(region) ||
    (region === "Regiões do Brasil" && n.country === "Brasil")
  );
}
export function filterNews(
  items: News[],
  filters: {
    q?: string | undefined;
    sport?: string | undefined;
    region?: string | undefined;
    date?: string | undefined;
  },
) {
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  return items.filter(
    (n) =>
      (!filters.sport || n.category_id === filters.sport) &&
      (!filters.region || matchesRegion(n, filters.region)) &&
      (!filters.date || n.published_at.slice(0, 10) >= filters.date) &&
      (!filters.q ||
        normalize(
          [n.title, n.summary, n.body, n.city, n.country, n.state, sportName(n.category_id)].join(
            " ",
          ),
        ).includes(normalize(filters.q))),
  );
}
export const dateLabel = (date: string) =>
  new Date(date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", timeZone: "UTC" });
export function safeUrl(url: string | null) {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : undefined;
  } catch {
    return undefined;
  }
}
