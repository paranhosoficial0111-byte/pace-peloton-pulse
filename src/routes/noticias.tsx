import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { portalQuery, pageHead, filterNews, sports, regions } from "@/lib/portal";
import {
  PageIntro,
  NewsCard,
  EmptyState,
  DemoNotice,
  LoadError,
  Missing,
} from "@/components/portal-ui";
export const Route = createFileRoute("/noticias")({
  validateSearch: z.object({
    q: z.string().optional(),
    sport: z.string().optional(),
    region: z.string().optional(),
    date: z.string().optional(),
  }),
  head: () => pageHead("Notícias"),
  loader: ({ context }) => context.queryClient.ensureQueryData(portalQuery()),
  errorComponent: LoadError,
  notFoundComponent: Missing,
  component: NewsPage,
});
function NewsPage() {
  const hydrated = useHydrated();
  const { data } = useSuspenseQuery(portalQuery());
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const items = filterNews(data.news, search);
  const change = (key: "q" | "sport" | "region" | "date", value: string) =>
    navigate({ search: (prev) => ({ ...prev, [key]: value || undefined }), replace: true });
  return (
    <div className="site-width">
      {hydrated && (
        <span className="sr-only" data-testid="news-ready">
          Busca pronta
        </span>
      )}
      <PageIntro
        eyebrow="FIQUE POR DENTRO"
        title="Todas as notícias"
        description="Histórias, novidades e informação dos quatro esportes que movem o seu mundo."
      />
      <DemoNotice />
      <div className="filters">
        <label>
          <span>Pesquisar</span>
          <input
            aria-label="Buscar notícias"
            placeholder="Atletas, assuntos, cidades…"
            value={search.q ?? ""}
            onChange={(e) => change("q", e.target.value)}
          />
        </label>
        <label>
          <span>Modalidade</span>
          <select
            aria-label="Filtrar modalidade"
            value={search.sport ?? ""}
            onChange={(e) => change("sport", e.target.value)}
          >
            <option value="">Todas as modalidades</option>
            {sports.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Região</span>
          <select
            aria-label="Filtrar região"
            value={search.region ?? ""}
            onChange={(e) => change("region", e.target.value)}
          >
            <option value="">Todas as regiões</option>
            {regions.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Publicadas a partir de</span>
          <input
            aria-label="Filtrar data"
            type="date"
            value={search.date ?? ""}
            onChange={(e) => change("date", e.target.value)}
          />
        </label>
      </div>
      <p className="results-label">
        {items.length} {items.length === 1 ? "notícia encontrada" : "notícias encontradas"} · Mais
        recentes primeiro
      </p>
      {items.length ? (
        <div className="listing-grid">
          {items.map((n) => (
            <NewsCard key={n.id} news={n} />
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}
