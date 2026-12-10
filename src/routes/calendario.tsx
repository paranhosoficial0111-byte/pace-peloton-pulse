import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { ChevronLeft, ChevronRight, List, CalendarDays } from "lucide-react";
import { portalQuery, pageHead, sports } from "@/lib/portal";
import { PageIntro, EventRow, DemoNotice, LoadError, Missing } from "@/components/portal-ui";
export const Route = createFileRoute("/calendario")({
  validateSearch: z.object({
    view: z.string().optional(),
    month: z.string().optional(),
    sport: z.string().optional(),
    country: z.string().optional(),
    state: z.string().optional(),
    city: z.string().optional(),
    from: z.string().optional(),
    until: z.string().optional(),
  }),
  head: () => pageHead("Calendário esportivo"),
  loader: ({ context }) => context.queryClient.ensureQueryData(portalQuery()),
  errorComponent: LoadError,
  notFoundComponent: Missing,
  component: Calendar,
});
function Calendar() {
  const hydrated = useHydrated();
  const { data } = useSuspenseQuery(portalQuery());
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const change = (key: string, value: string) =>
    navigate({ search: (prev) => ({ ...prev, [key]: value || undefined }), replace: true });
  const first = data.events[0];
  const month = /^\d{4}-\d{2}$/.test(search.month ?? "")
    ? search.month!
    : (first?.event_date.slice(0, 7) ?? "2027-01");
  const base = new Date(`${month}-01T12:00:00Z`);
  const valid = Number.isFinite(base.getTime()) ? base : new Date("2027-01-01T12:00:00Z");
  const days = new Date(Date.UTC(valid.getUTCFullYear(), valid.getUTCMonth() + 1, 0)).getUTCDate();
  const offset = (valid.getUTCDay() + 6) % 7;
  const items = data.events.filter(
    (e) =>
      (!search.sport || e.category_id === search.sport) &&
      (!search.country || e.country === search.country) &&
      (!search.state || e.state === search.state) &&
      (!search.city || e.city === search.city) &&
      (!search.from || e.event_date >= search.from) &&
      (!search.until || e.event_date <= search.until),
  );
  const step = (n: number) => {
    const d = new Date(valid);
    d.setUTCMonth(d.getUTCMonth() + n);
    change("month", d.toISOString().slice(0, 7));
  };
  return (
    <div className="site-width">
      {hydrated && (
        <span data-testid="calendar-ready" className="sr-only">
          Calendário pronto
        </span>
      )}
      <PageIntro
        eyebrow="ENCONTRE SEU PRÓXIMO DESAFIO"
        title="Calendário esportivo"
        description="Corridas, pedais e novos desafios. Organize os próximos passos da sua jornada."
      />
      <DemoNotice />
      <div className="filters">
        <label>
          <span>Modalidade</span>
          <select
            aria-label="Modalidade do evento"
            value={search.sport ?? ""}
            onChange={(e) => change("sport", e.target.value)}
          >
            <option value="">Todas</option>
            {sports.map((s) => (
              <option value={s.id} key={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        {(["country", "state", "city"] as const).map((key) => (
          <label key={key}>
            <span>{{ country: "País", state: "Estado", city: "Cidade" }[key]}</span>
            <select
              aria-label={
                { country: "País do evento", state: "Estado do evento", city: "Cidade do evento" }[
                  key
                ]
              }
              value={search[key] ?? ""}
              onChange={(e) => change(key, e.target.value)}
            >
              <option value="">Todos</option>
              {[...new Set(data.events.map((e) => e[key]).filter(Boolean))].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        ))}
        <label>
          <span>De</span>
          <input
            aria-label="Início do período"
            type="date"
            value={search.from ?? ""}
            onChange={(e) => change("from", e.target.value)}
          />
        </label>
        <label>
          <span>Até</span>
          <input
            aria-label="Fim do período"
            type="date"
            value={search.until ?? ""}
            onChange={(e) => change("until", e.target.value)}
          />
        </label>
      </div>
      <div className="calendar-controls">
        <div className="toggle-group">
          <button
            className={`button outline ${search.view !== "month" ? "selected" : ""}`}
            onClick={() => change("view", "list")}
          >
            <List size={15} />
            Lista
          </button>
          <button
            className={`button outline ${search.view === "month" ? "selected" : ""}`}
            onClick={() => change("view", "month")}
          >
            <CalendarDays size={15} />
            Mês
          </button>
        </div>
        {search.view === "month" && (
          <>
            <h2>
              {valid.toLocaleDateString("pt-BR", {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
            </h2>
            <div className="toggle-group">
              <button className="button outline" aria-label="Mês anterior" onClick={() => step(-1)}>
                <ChevronLeft size={16} />
              </button>
              <button className="button outline" aria-label="Próximo mês" onClick={() => step(1)}>
                <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>
      {search.view === "month" ? (
        <div className="month-grid">
          {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => (
            <div className="weekday" key={d}>
              {d}
            </div>
          ))}
          {Array.from({ length: Math.ceil((days + offset) / 7) * 7 }, (_, i) => {
            const day = i - offset + 1;
            const date = `${valid.toISOString().slice(0, 7)}-${String(day).padStart(2, "0")}`;
            return (
              <div className="month-day" key={i}>
                {day > 0 && day <= days && (
                  <>
                    <span>{day}</span>
                    {items
                      .filter((e) => e.event_date === date)
                      .map((e) => (
                        <Link
                          className="month-event"
                          key={e.id}
                          to="/evento/$id"
                          params={{ id: e.id }}
                        >
                          {e.name}
                        </Link>
                      ))}
                  </>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="events-list">
          {items.map((e) => (
            <EventRow event={e} key={e.id} />
          ))}
          {!items.length && (
            <div className="empty-state">
              <h3>Nenhum evento para estes filtros</h3>
              <p>Selecione outra modalidade ou período.</p>
            </div>
          )}
        </div>
      )}
      <div className="reading-info">
        Todos os eventos iniciais são exemplos de apresentação, não competições confirmadas.
        Consulte sempre os sites oficiais antes de planejar sua participação.
      </div>
    </div>
  );
}
