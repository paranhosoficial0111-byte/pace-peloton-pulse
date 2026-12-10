import { createFileRoute, useHydrated, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { portalQuery, pageHead, filterNews } from "@/lib/portal";
import { getRegion } from "@/lib/portal.functions";
import {
  PageIntro,
  RegionDialog,
  NewsCard,
  EmptyState,
  DemoNotice,
  LoadError,
  Missing,
} from "@/components/portal-ui";
export const Route = createFileRoute("/minha-regiao")({
  head: () => pageHead("Minha região"),
  loader: ({ context }) => context.queryClient.ensureQueryData(portalQuery()),
  errorComponent: LoadError,
  notFoundComponent: Missing,
  component: Regional,
});
function Regional() {
  const { data } = useSuspenseQuery(portalQuery());
  const hydrated = useHydrated();
  const region = useQuery({
    queryKey: ["region"],
    queryFn: () => getRegion(),
    enabled: hydrated,
    staleTime: Infinity,
  });
  const [open, setOpen] = useState(false);
  const selected = hydrated ? (region.data ?? "Mundo") : "Mundo";
  const items = filterNews(data.news, { region: selected });
  return (
    <div className="site-width">
      {hydrated && (
        <span data-testid="region-ready" className="sr-only">
          Região pronta
        </span>
      )}
      <PageIntro
        eyebrow="PERTO DE VOCÊ"
        title="Minha região"
        description="O mundo é grande. Mas o esporte também acontece na sua rua."
      />
      <div className="regional-banner">
        <div>
          <h2>
            <MapPin size={23} className="inline text-primary" /> {selected}
          </h2>
          <p>Sua seleção é salva para a próxima visita. O início permanece global.</p>
        </div>
        <button className="button primary" onClick={() => setOpen(true)}>
          Alterar região
        </button>
      </div>
      <DemoNotice />
      {!hydrated || region.isLoading ? (
        <div className="empty-state">Carregando sua região…</div>
      ) : (
        <>
          <p className="results-label" style={{ marginTop: 25 }}>
            {items.length} notícias na sua região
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
        </>
      )}
      {region.error && (
        <p role="alert">
          Não foi possível recuperar sua preferência. Selecione a região novamente.
        </p>
      )}
      <div className="reading-info">
        Quer acompanhar notícias de todos os lugares?{" "}
        <Link className="text-primary" to="/">
          Volte à visão global →
        </Link>
      </div>
      {open && <RegionDialog current={selected} onClose={() => setOpen(false)} />}
    </div>
  );
}
