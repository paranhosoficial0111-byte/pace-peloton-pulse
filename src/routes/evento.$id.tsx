import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { eventQuery, pageHead, sportName, safeUrl } from "@/lib/portal";
import { PageIntro, LoadError, Missing } from "@/components/portal-ui";
export const Route = createFileRoute("/evento/$id")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(eventQuery(params.id)),
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.name ?? "Detalhes do evento",
      loaderData?.description ?? "Calendário dos esportes de resistência.",
    ),
  errorComponent: LoadError,
  notFoundComponent: Missing,
  component: Event,
});
function Event() {
  const { id } = Route.useParams();
  const { data: e } = useSuspenseQuery(eventQuery(id));
  const url = safeUrl(e.official_url);
  return (
    <div className="article">
      <div className="breadcrumb">
        <Link to="/">Início</Link> / <Link to="/calendario">Calendário</Link>
      </div>
      <PageIntro
        eyebrow={sportName(e.category_id)}
        title={e.name}
        description="Conheça os detalhes do evento e prepare seu próximo desafio."
      />
      {e.is_demo && (
        <div className="reading-info">
          EVENTO DEMONSTRATIVO · Não é uma competição real ou confirmada. Não há inscrições
          disponíveis.
        </div>
      )}
      <div className="event-details">
        <div>
          <small>Data {e.is_demo ? "ilustrativa" : ""}</small>
          <strong>
            {new Date(`${e.event_date}T12:00:00Z`).toLocaleDateString("pt-BR", {
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })}
          </strong>
        </div>
        <div>
          <small>Local</small>
          <strong>{[e.city, e.state, e.country].filter(Boolean).join(", ")}</strong>
        </div>
        <div>
          <small>Modalidade</small>
          <strong>{sportName(e.category_id)}</strong>
        </div>
      </div>
      <div className="article-body">
        <p>{e.description}</p>
      </div>
      {url ? (
        <a className="button primary" href={url} target="_blank" rel="noopener noreferrer">
          Acessar site oficial ↗
        </a>
      ) : (
        <p className="results-label">
          {e.is_demo
            ? "Exemplo sem organização ou site oficial."
            : "Site oficial ainda não informado."}
        </p>
      )}
      <Link className="button outline" to="/calendario">
        Voltar ao calendário
      </Link>
    </div>
  );
}
