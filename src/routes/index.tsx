import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, MapPin, Globe2, CalendarDays } from "lucide-react";
import { portalQuery, sports, pageHead } from "@/lib/portal";
import {
  FeatureCard,
  NewsCard,
  SectionTitle,
  EventRow,
  SportIcon,
  DemoNotice,
  LoadError,
  Missing,
} from "@/components/portal-ui";
export const Route = createFileRoute("/")({
  head: () => pageHead("Início"),
  loader: ({ context }) => context.queryClient.ensureQueryData(portalQuery()),
  pendingComponent: () => (
    <div className="site-width empty-state">Carregando seu mundo esportivo…</div>
  ),
  errorComponent: LoadError,
  notFoundComponent: Missing,
  component: Home,
});
function Home() {
  const { data } = useSuspenseQuery(portalQuery());
  const featured = data.news.filter((n) => n.featured);
  const main = featured[0] ?? data.news[0];
  return (
    <div className="site-width home-page">
      <div className="world-nav">
        <div>
          <Link to="/" className="selected">
            <Globe2 size={15} />
            Visão global
          </Link>
          <Link to="/minha-regiao">
            <MapPin size={15} />
            Minha região
          </Link>
        </div>
        <span>O esporte não tem fronteiras. A sua informação também não.</span>
      </div>
      <DemoNotice />
      <div className="home-heading">
        <div>
          <span className="eyebrow">INFORMAÇÃO EM MOVIMENTO</span>
          <h1>
            O seu ritmo. <span>O mundo inteiro.</span>
          </h1>
        </div>
        <span className="edition-label">
          <span className="live-dot" /> EDIÇÃO GLOBAL
        </span>
      </div>
      {main && (
        <section className="feature-grid" aria-label="Notícias em destaque">
          <FeatureCard news={main} main />
          <div className="feature-side">
            {featured
              .filter((n) => n.id !== main.id)
              .slice(0, 3)
              .map((n) => (
                <FeatureCard key={n.id} news={n} />
              ))}
          </div>
        </section>
      )}
      <section className="sports-strip" aria-label="Modalidades">
        {sports.map((s) => (
          <Link key={s.id} to="/modalidade/$sport" params={{ sport: s.id }}>
            <div className="sport-icon">
              <SportIcon id={s.id} />
            </div>
            <div>
              <span>EXPLORE A MODALIDADE</span>
              <strong>{s.name}</strong>
            </div>
            <ArrowRight size={18} />
          </Link>
        ))}
      </section>
      <div className="news-layout">
        <section>
          <SectionTitle link="/noticias">
            Últimas <span>notícias</span>
          </SectionTitle>
          <div className="news-grid">
            {data.news.slice(0, 6).map((n) => (
              <NewsCard key={n.id} news={n} />
            ))}
          </div>
          <Link to="/noticias" className="button outline full-width all-news">
            Explorar todas as notícias <ArrowRight size={17} />
          </Link>
        </section>
        <aside>
          <section className="calendar-panel">
            <div className="aside-heading">
              <CalendarDays size={22} />
              <h2>Na sua agenda</h2>
            </div>
            <p>Seu próximo desafio começa aqui.</p>
            {data.events.slice(0, 3).map((e) => (
              <EventRow event={e} key={e.id} />
            ))}
            <Link to="/calendario" className="button outline full-width">
              Ver calendário completo <ArrowRight size={15} />
            </Link>
            <small>Eventos demonstrativos, sem inscrições.</small>
          </section>
          <section className="region-promo">
            <div className="region-art">
              <Globe2 size={95} />
              <MapPin size={30} />
            </div>
            <span className="eyebrow">PERTO DE VOCÊ</span>
            <h2>
              O esporte acontece
              <br />
              na sua região.
            </h2>
            <p>Descubra notícias e desafios que estão mais perto do seu próximo passo.</p>
            <Link to="/minha-regiao" className="button primary full-width">
              Explorar minha região <ArrowRight size={17} />
            </Link>
          </section>
        </aside>
      </div>
      <section className="international">
        <SectionTitle link="/noticias">
          Além das <span>fronteiras</span>
        </SectionTitle>
        <div className="international-intro">
          <Globe2 size={16} />
          Histórias que movimentam o esporte pelo mundo.
        </div>
        <div className="international-grid">
          {data.news
            .filter((n) => n.country !== "Brasil")
            .slice(0, 3)
            .map((n) => (
              <NewsCard news={n} key={n.id} compact />
            ))}
        </div>
      </section>
      <section className="by-sport">
        <SectionTitle>
          Uma paixão. <span>Quatro modalidades.</span>
        </SectionTitle>
        <div className="sport-columns">
          {sports.map((s) => (
            <div key={s.id}>
              <Link className="sport-column-title" to="/modalidade/$sport" params={{ sport: s.id }}>
                <SportIcon id={s.id} />
                <h3>{s.name}</h3>
                <ArrowRight size={17} />
              </Link>
              {data.news
                .filter((n) => n.category_id === s.id)
                .slice(0, 1)
                .map((n) => (
                  <NewsCard news={n} key={n.id} compact />
                ))}
            </div>
          ))}
        </div>
      </section>
      <div className="closing-strip">
        <span>
          VIVA O ESPORTE.
          <br />
          <strong>ACOMPANHE CADA MOVIMENTO.</strong>
        </span>
        <Link to="/noticias" className="button primary">
          Encontre sua próxima leitura <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
