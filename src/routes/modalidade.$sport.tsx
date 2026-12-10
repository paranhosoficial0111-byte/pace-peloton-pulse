import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { portalQuery, sports, pageHead, sportName } from "@/lib/portal";
import {
  NewsCard,
  FeatureCard,
  PageIntro,
  SectionTitle,
  EventRow,
  EmptyState,
  DemoNotice,
  LoadError,
  Missing,
} from "@/components/portal-ui";
export const Route = createFileRoute("/modalidade/$sport")({
  head: ({ params }) => pageHead(sportName(params.sport)),
  loader: ({ context, params }) => {
    if (!sports.some((s) => s.id === params.sport)) throw notFound();
    return context.queryClient.ensureQueryData(portalQuery());
  },
  errorComponent: LoadError,
  notFoundComponent: Missing,
  component: SportPage,
});
function SportPage() {
  const { sport } = Route.useParams();
  const { data } = useSuspenseQuery(portalQuery());
  const news = data.news.filter((n) => n.category_id === sport);
  const first = news[0];
  return (
    <div className="site-width">
      <PageIntro
        eyebrow="VIVA A SUA MODALIDADE"
        title={sportName(sport)}
        description="Competições, atletas, resultados e histórias. Tudo para acompanhar o seu esporte."
      />
      <DemoNotice />
      <div className="news-layout" style={{ marginTop: 24 }}>
        <section>
          {first && (
            <div style={{ height: 480, marginBottom: 30 }}>
              <FeatureCard news={first} main />
            </div>
          )}
          <SectionTitle>Mais da modalidade</SectionTitle>
          <div className="news-grid">
            {news.slice(1).map((n) => (
              <NewsCard key={n.id} news={n} />
            ))}
          </div>
          {!news.length && <EmptyState />}
        </section>
        <aside>
          <section className="calendar-panel">
            <SectionTitle link="/calendario" linkText="Calendário">
              Próximos eventos
            </SectionTitle>
            {data.events
              .filter((e) => e.category_id === sport)
              .map((e) => (
                <EventRow key={e.id} event={e} />
              ))}
            <small>Eventos demonstrativos.</small>
          </section>
        </aside>
      </div>
    </div>
  );
}
