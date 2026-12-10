import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  articleQuery,
  portalQuery,
  imageFor,
  sportName,
  pageHead,
  safeUrl,
  dateLabel,
} from "@/lib/portal";
import { NewsCard, SectionTitle, LoadError, Missing } from "@/components/portal-ui";
export const Route = createFileRoute("/noticia/$id")({
  loader: async ({ context, params }) => {
    const item = await context.queryClient.ensureQueryData(articleQuery(params.id));
    await context.queryClient.ensureQueryData(portalQuery());
    return item;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.title ?? "Notícia",
      loaderData?.summary ?? "Notícias dos esportes de resistência.",
    ),
  errorComponent: LoadError,
  notFoundComponent: Missing,
  component: Article,
});
function Article() {
  const { id } = Route.useParams();
  const { data: n } = useSuspenseQuery(articleQuery(id));
  const { data } = useSuspenseQuery(portalQuery());
  const source = safeUrl(n.source_url);
  return (
    <article className="article">
      <div className="breadcrumb">
        <Link to="/">Início</Link>
        <span>/</span>
        <Link to="/modalidade/$sport" params={{ sport: n.category_id }}>
          {sportName(n.category_id)}
        </Link>
      </div>
      <span className={`category category-${n.category_id}`}>{sportName(n.category_id)}</span>
      {n.is_demo && (
        <div className="reading-info">
          CONTEÚDO DEMONSTRATIVO · Este texto é um exemplo editorial, não uma notícia real. A imagem
          é ilustrativa, gerada por IA.
        </div>
      )}
      <h1>{n.title}</h1>
      <p className="article-summary">{n.summary}</p>
      <div className="article-meta">
        <span>{n.is_demo ? "Redação PACE360 · Exemplo" : n.source}</span>
        <span>
          {dateLabel(n.published_at)} ·{" "}
          {new Date(n.published_at).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "UTC",
          })}{" "}
          UTC
        </span>
        <span>{[n.city, n.country, n.region].filter(Boolean).join(" · ")}</span>
      </div>
      <img
        className="article-cover"
        src={imageFor(n)}
        alt={n.title}
        width={1200}
        height={675}
        fetchPriority="high"
      />
      <p className="article-caption">
        {n.is_demo
          ? "Imagem ilustrativa gerada por IA. Não retrata o evento ou atletas reais citados em uma notícia."
          : `Imagem da matéria · ${n.source}`}
      </p>
      <div className="article-body">
        {n.body
          .split(/\n|\\n/)
          .filter(Boolean)
          .map((p, i) => (
            <p key={i}>{p}</p>
          ))}
      </div>
      <div className="article-source">
        Fonte: {n.is_demo ? "Conteúdo demonstrativo do PACE360" : n.source}
        {source && (
          <>
            {" "}
            ·{" "}
            <a href={source} target="_blank" rel="noopener noreferrer">
              Consultar publicação original ↗
            </a>
          </>
        )}
      </div>
      <section className="related">
        <SectionTitle>
          Continue em <span>movimento</span>
        </SectionTitle>
        <div className="news-grid">
          {data.news
            .filter((item) => item.id !== id && item.category_id === n.category_id)
            .slice(0, 2)
            .map((item) => (
              <NewsCard key={item.id} news={item} />
            ))}
        </div>
      </section>
    </article>
  );
}
