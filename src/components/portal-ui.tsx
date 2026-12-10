import { Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  UserRound,
  MapPin,
  ChevronDown,
  X,
  Menu,
  Globe2,
  ArrowUp,
  Activity,
  Bike,
  Waves,
  Footprints,
  CalendarDays,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getRegion, saveRegion } from "@/lib/portal.functions";
import {
  sports,
  regions,
  states,
  sportName,
  imageFor,
  dateLabel,
  type News,
  type SportEvent,
} from "@/lib/portal";
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark">
        <Activity size={24} />
      </span>
      <span>
        PACE<span className="text-primary">360</span>
        <small>SEU MUNDO EM MOVIMENTO</small>
      </span>
    </span>
  );
}
export function Header() {
  const hydrated = useHydrated();
  const [menu, setMenu] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const region = useQuery({
    queryKey: ["region"],
    queryFn: () => getRegion(),
    enabled: hydrated,
    staleTime: Infinity,
  });
  const user = useQuery({
    queryKey: ["session-user"],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      return data.user;
    },
    enabled: hydrated,
    staleTime: Infinity,
  });
  return (
    <>
      {hydrated && (
        <span data-testid="app-ready" className="sr-only">
          Portal pronto
        </span>
      )}
      <div className="top-bar">
        <div className="site-width">
          <span>QUATRO ESPORTES. UMA SÓ PAIXÃO.</span>
          <span>
            <Globe2 size={12} /> Cobertura global <span className="top-divider">|</span> Edição
            demonstrativa
          </span>
        </div>
      </div>
      <header className="main-header">
        <div className="site-width header-row">
          <Link to="/" aria-label="PACE360 início">
            <Brand />
          </Link>
          <nav
            aria-label="Navegação principal"
            className={menu ? "desktop-nav mobile-open" : "desktop-nav"}
          >
            <Link
              to="/"
              activeProps={{ className: "active" }}
              activeOptions={{ exact: true }}
              onClick={() => setMenu(false)}
            >
              Início
            </Link>
            {sports.map((s) => (
              <Link
                key={s.id}
                to="/modalidade/$sport"
                params={{ sport: s.id }}
                activeProps={{ className: "active" }}
                onClick={() => setMenu(false)}
              >
                {s.short}
              </Link>
            ))}
            <Link
              to="/noticias"
              activeProps={{ className: "active" }}
              onClick={() => setMenu(false)}
            >
              Notícias
            </Link>
            <Link
              to="/calendario"
              activeProps={{ className: "active" }}
              onClick={() => setMenu(false)}
            >
              Calendário
            </Link>
          </nav>
          <div className="header-actions">
            <button
              className="icon-button"
              aria-label="Pesquisar"
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Search size={19} />
            </button>
            <Link
              className="icon-button user-button"
              to={hydrated && user.data ? "/admin" : "/auth"}
              aria-label={hydrated && user.data ? "Minha conta" : "Entrar"}
            >
              <UserRound size={19} />
            </Link>
            <button className="region-button" onClick={() => setRegionOpen(true)}>
              <MapPin size={15} />
              <span>{hydrated ? (region.data ?? "Mundo") : "Mundo"}</span>
              <ChevronDown size={13} />
            </button>
            <button
              className="icon-button mobile-toggle"
              aria-label={menu ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {searchOpen && (
          <form
            className="site-width header-search"
            onSubmit={(e) => {
              e.preventDefault();
              setSearchOpen(false);
              navigate({ to: "/noticias", search: { q } });
            }}
          >
            <Search size={20} />
            <input
              aria-label="Pesquisar notícias"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Atletas, competições, cidades, modalidades…"
              autoFocus
            />
            <button className="button primary" type="submit">
              Buscar
            </button>
          </form>
        )}
      </header>
      {regionOpen && (
        <RegionDialog current={region.data ?? "Mundo"} onClose={() => setRegionOpen(false)} />
      )}
    </>
  );
}
export function RegionDialog({ current, onClose }: { current: string; onClose: () => void }) {
  const [selected, setSelected] = useState(regions.includes(current) ? current : "Brasil");
  const [state, setState] = useState(states.includes(current) ? current : "");
  const [city, setCity] = useState("");
  const client = useQueryClient();
  const save = useServerFn(saveRegion);
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: (region) => {
      client.setQueryData(["region"], region);
      onClose();
    },
  });
  const portal = useQuery({
    queryKey: ["region-cities"],
    queryFn: async () => {
      const { data } = await supabase
        .from("news")
        .select("city,state")
        .eq("country", "Brasil")
        .eq("published", true)
        .limit(100);
      return data ?? [];
    },
  });
  const cities = [
    ...new Set((portal.data ?? []).filter((n) => n.state === state && n.city).map((n) => n.city)),
  ];
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="region-title"
        className="modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal-close icon-button"
          aria-label="Fechar seleção de região"
          onClick={onClose}
        >
          <X />
        </button>
        <MapPin className="text-primary" size={30} />
        <h2 id="region-title">Seu esporte, mais perto.</h2>
        <p>
          Escolha uma região para acompanhar notícias locais. O início continua mostrando o mundo
          inteiro.
        </p>
        <label>
          Região
          <select
            aria-label="Região"
            value={selected}
            onChange={(e) => {
              setSelected(e.target.value);
              setState("");
              setCity("");
            }}
          >
            {regions.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        {["Brasil", "Regiões do Brasil"].includes(selected) && (
          <label>
            Estado
            <select
              aria-label="Estado"
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setCity("");
              }}
            >
              <option value="">Todo o Brasil</option>
              {states.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        )}
        {state && cities.length > 0 && (
          <label>
            Cidade
            <select aria-label="Cidade" value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">Todo o estado</option>
              {cities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        )}
        {mutation.error && <p role="alert">{mutation.error.message}</p>}
        <button
          className="button primary full-width"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ data: { region: city || state || selected } })}
        >
          {mutation.isPending ? "Salvando…" : "Salvar minha região"}
          <ArrowRight size={17} />
        </button>
      </section>
    </div>
  );
}
export function SectionTitle({
  children,
  link,
  linkText = "Ver todas",
}: {
  children: ReactNode;
  link?: "/noticias" | "/calendario";
  linkText?: string;
}) {
  return (
    <div className="section-title">
      <h2>{children}</h2>
      {link && (
        <Link to={link}>
          {linkText}
          <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}
export function NewsCard({ news, compact = false }: { news: News; compact?: boolean }) {
  return (
    <Link
      to="/noticia/$id"
      params={{ id: news.id }}
      className={compact ? "news-card compact" : "news-card"}
    >
      <div className="card-image">
        <img src={imageFor(news)} alt={news.title} width={640} height={360} loading="lazy" />
        <span className={`category category-${news.category_id}`}>
          {sportName(news.category_id)}
        </span>
        {news.is_demo && <span className="example-badge">EXEMPLO</span>}
      </div>
      <div className="card-copy">
        <div className="news-meta">
          {dateLabel(news.published_at)}
          <span>•</span>
          {news.country || news.region}
        </div>
        <h3>{news.title}</h3>
        {!compact && <p>{news.summary}</p>}
        <div className="card-bottom">
          <span>{news.is_demo ? "Redação PACE360 · Exemplo" : news.source}</span>
          <ArrowUpRight size={17} />
        </div>
      </div>
    </Link>
  );
}
export function FeatureCard({ news, main = false }: { news: News; main?: boolean }) {
  return (
    <Link
      to="/noticia/$id"
      params={{ id: news.id }}
      className={main ? "feature-card feature-main" : "feature-card"}
    >
      <img
        src={imageFor(news)}
        alt={news.title}
        width={main ? 1200 : 600}
        height={main ? 800 : 400}
        {...(main ? { fetchPriority: "high" as const } : {})}
      />
      <div className="feature-shade" />
      <div className="feature-copy">
        <div className="feature-tags">
          <span className={`category category-${news.category_id}`}>
            {sportName(news.category_id)}
          </span>
          {news.is_demo && <span className="feature-example">CONTEÚDO DEMONSTRATIVO</span>}
        </div>
        <h2>{news.title}</h2>
        {main && <p>{news.summary}</p>}
        <div className="feature-meta">
          <span>
            {dateLabel(news.published_at)} ·{" "}
            {new Date(news.published_at).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "UTC",
            })}{" "}
            UTC
          </span>
          {main ? (
            <span className="feature-read">
              Leia mais <ArrowRight size={17} />
            </span>
          ) : (
            <ArrowUpRight size={20} />
          )}
        </div>
      </div>
    </Link>
  );
}
export function EventRow({ event }: { event: SportEvent }) {
  const date = new Date(`${event.event_date}T12:00:00Z`);
  return (
    <Link to="/evento/$id" params={{ id: event.id }} className="event-row">
      <div className="event-date">
        <span>
          {date
            .toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" })
            .replace(".", "")
            .toUpperCase()}
        </span>
        <strong>{date.getUTCDate()}</strong>
      </div>
      <div>
        <span className="event-sport">{sportName(event.category_id)}</span>
        <h3>{event.name}</h3>
        <p>
          <MapPin size={12} />
          {event.city}, {event.country}
        </p>
      </div>
      <ArrowUpRight size={17} />
    </Link>
  );
}
export function SportIcon({ id, size = 23 }: { id: string; size?: number }) {
  return id === "ciclismo" ? (
    <Bike size={size} />
  ) : id === "triatlo" ? (
    <Waves size={size} />
  ) : id === "duatlo" ? (
    <Activity size={size} />
  ) : (
    <Footprints size={size} />
  );
}
export function Footer() {
  return (
    <>
      <footer>
        <div className="site-width footer-grid">
          <div className="footer-intro">
            <Link to="/">
              <Brand />
            </Link>
            <p>
              O mundo dos esportes de resistência em um só lugar. Informação que acompanha o seu
              ritmo.
            </p>
            <div className="footer-statement">CORRA. PEDALE. SUPERE.</div>
          </div>
          <div>
            <h4>Explore</h4>
            {sports.map((s) => (
              <Link key={s.id} to="/modalidade/$sport" params={{ sport: s.id }}>
                {s.name}
              </Link>
            ))}
          </div>
          <div>
            <h4>Seu mundo</h4>
            <Link to="/noticias">Todas as notícias</Link>
            <Link to="/minha-regiao">Minha região</Link>
            <Link to="/calendario">Calendário de eventos</Link>
            <Link to="/sobre">Sobre o PACE360</Link>
          </div>
          <div>
            <h4>Informações</h4>
            <Link to="/contato">Contato</Link>
            <Link to="/privacidade">Política de privacidade</Link>
            <Link to="/termos">Termos de uso</Link>
            <Link to="/auth">Área administrativa</Link>
          </div>
        </div>
        <div className="site-width footer-bottom">
          <span>© 2026 PACE360. Seu mundo em movimento.</span>
          <span>Edição demonstrativa · Imagens ilustrativas geradas por IA</span>
        </div>
      </footer>
      <button
        className="back-top icon-button"
        aria-label="Voltar ao topo"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <ArrowUp size={20} />
      </button>
    </>
  );
}
export function EmptyState() {
  return (
    <div className="empty-state">
      <Search size={30} />
      <h3>Nenhuma notícia encontrada</h3>
      <p>Tente outra modalidade, região ou palavra-chave.</p>
    </div>
  );
}
export function LoadError() {
  return (
    <div className="site-width empty-state">
      <h2>Não foi possível carregar esta página.</h2>
      <p>Atualize a página para tentar novamente.</p>
    </div>
  );
}
export function Missing() {
  return (
    <div className="site-width empty-state">
      <h2>Conteúdo não encontrado</h2>
      <Link to="/">Voltar ao início</Link>
    </div>
  );
}
export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
export function DemoNotice() {
  return (
    <div className="demo-notice">
      <span className="live-dot" />
      EDIÇÃO DEMONSTRATIVA
      <span>
        Conteúdos de exemplo. Nenhuma notícia ou competição fictícia é apresentada como real.
      </span>
    </div>
  );
}
