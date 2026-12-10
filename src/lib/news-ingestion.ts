/** Provider-independent preparation only: no remote requests or automatic publication. */
export type IncomingNews = {
  title: string;
  summary?: string;
  url: string;
  externalId?: string;
  sourceId: string;
  publishedAt: string;
  country?: string;
  state?: string;
  city?: string;
};
export function normalizeOriginalUrl(value: string) {
  const url = new URL(value);
  if (!["https:", "http:"].includes(url.protocol)) throw new Error("Fonte inválida.");
  url.hash = "";
  for (const key of [...url.searchParams.keys()])
    if (key.startsWith("utm_") || ["fbclid", "gclid"].includes(key)) url.searchParams.delete(key);
  url.searchParams.sort();
  return url.href.replace(/\/$/, "");
}
const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function classifyNews(
  item: IncomingNews,
  defaults: { category?: string | null; region?: string } = {},
) {
  const text = plain(`${item.title} ${item.summary ?? ""}`);
  const category = /\b(triatlo|triathlon|ironman|70\.3)\b/.test(text)
    ? "triatlo"
    : /\b(duatlo|duathlon)\b/.test(text)
      ? "duatlo"
      : /\b(ciclismo|cycling|pelotao|mountain bike|bmx|tour de france|giro)\b/.test(text)
        ? "ciclismo"
        : /\b(corrida|running|maratona|marathon|meia maratona|5 km|10 km)\b/.test(text)
          ? "corrida"
          : (defaults.category ?? null);
  const places = [
    {
      country: "Brasil",
      region: "América do Sul",
      terms: ["brasil", "brazil", "curitiba", "sao paulo", "parana"],
    },
    { country: "França", region: "Europa", terms: ["franca", "france", "paris"] },
    { country: "Alemanha", region: "Europa", terms: ["alemanha", "germany", "berlim", "berlin"] },
    { country: "Portugal", region: "Europa", terms: ["portugal", "lisboa"] },
    {
      country: "Estados Unidos",
      region: "América do Norte",
      terms: ["estados unidos", "united states", "boston", "new york"],
    },
    { country: "Austrália", region: "Oceania", terms: ["australia", "sydney"] },
  ];
  const place = places.find((p) => p.terms.some((term) => text.includes(term)));
  const city = item.city ?? (text.includes("curitiba") ? "Curitiba" : "");
  const state = item.state ?? (city === "Curitiba" ? "Paraná" : "");
  return {
    category,
    region: place?.region ?? defaults.region ?? "Mundo",
    country: item.country ?? place?.country ?? "",
    state,
    city,
    needsReview: !category || (!place && !item.country),
    originalUrl: normalizeOriginalUrl(item.url),
  };
}
export function deduplicateNews(items: IncomingNews[]) {
  const urls = new Set<string>();
  const ids = new Set<string>();
  return items.filter((item) => {
    const url = normalizeOriginalUrl(item.url);
    const id = item.externalId ? `${item.sourceId}:${item.externalId}` : null;
    if (urls.has(url) || (id && ids.has(id))) return false;
    urls.add(url);
    if (id) ids.add(id);
    return true;
  });
}
