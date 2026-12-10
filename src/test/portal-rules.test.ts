import { describe, it, expect } from "vitest";
import { filterNews, matchesRegion, type News } from "@/lib/portal";
import {
  classifyNews,
  deduplicateNews,
  normalizeOriginalUrl,
  type IncomingNews,
} from "@/lib/news-ingestion";
const row = (values: Partial<News>): News => ({
  id: "a",
  title: "Duatlo em Curitiba",
  summary: "Corrida e ciclismo",
  body: "Exemplo",
  category_id: "duatlo",
  region: "América do Sul",
  country: "Brasil",
  state: "Paraná",
  city: "Curitiba",
  source: "Exemplo",
  source_url: null,
  image_url: "",
  published_at: "2026-12-10T09:00:00Z",
  featured: false,
  is_demo: true,
  published: true,
  source_id: null,
  external_id: null,
  ...values,
});
const item = (values: Partial<IncomingNews>): IncomingNews => ({
  title: "Triatlo em Curitiba",
  url: "https://example.org/noticia",
  sourceId: "1",
  publishedAt: "2026-12-10",
  ...values,
});
describe("Regras editoriais e região", () => {
  it("mantém a visão mundial sem excluir regiões", () =>
    expect(
      filterNews([row({}), row({ country: "França", region: "Europa", city: "Paris" })], {}),
    ).toHaveLength(2));
  it("Minha Região filtra Curitiba", () =>
    expect(filterNews([row({}), row({ city: "São Paulo" })], { region: "Curitiba" })).toHaveLength(
      1,
    ));
  it("permite hierarquia Brasil e Paraná", () => {
    expect(matchesRegion(row({}), "Brasil")).toBe(true);
    expect(matchesRegion(row({}), "Paraná")).toBe(true);
    expect(matchesRegion(row({}), "Europa")).toBe(false);
  });
  it("busca modalidade e cidade sem acentos", () =>
    expect(filterNews([row({})], { q: "curitiba", sport: "duatlo" })).toHaveLength(1));
  it("exclui artigos anteriores à data", () =>
    expect(filterNews([row({})], { date: "2026-12-11" })).toHaveLength(0));
});
describe("Preparação de múltiplas fontes", () => {
  it("identifica triatlo, Brasil, Paraná e Curitiba", () =>
    expect(classifyNews(item({}))).toMatchObject({
      category: "triatlo",
      country: "Brasil",
      state: "Paraná",
      city: "Curitiba",
      region: "América do Sul",
      needsReview: false,
    }));
  it("não confunde duatlo com corrida", () =>
    expect(classifyNews(item({ title: "Duatlo: corrida e ciclismo" }))).toMatchObject({
      category: "duatlo",
    }));
  it("identifica ciclismo internacional", () =>
    expect(classifyNews(item({ title: "Tour de France em Paris" }))).toMatchObject({
      category: "ciclismo",
      region: "Europa",
      country: "França",
    }));
  it("mantém desconhecidos para revisão", () =>
    expect(classifyNews(item({ title: "Novidades de hoje" }))).toMatchObject({
      category: null,
      needsReview: true,
    }));
  it("normaliza rastreadores do link original", () =>
    expect(normalizeOriginalUrl("https://example.org/noticia/?utm_source=rss#top")).toBe(
      "https://example.org/noticia",
    ));
  it("evita mesma URL em diferentes fontes", () =>
    expect(
      deduplicateNews([
        item({}),
        item({ sourceId: "2", url: "https://example.org/noticia?utm_source=rss" }),
      ]),
    ).toHaveLength(1));
  it("evita identificador duplicado na mesma fonte", () =>
    expect(
      deduplicateNews([
        item({ externalId: "x" }),
        item({ externalId: "x", url: "https://example.org/other" }),
      ]),
    ).toHaveLength(1));
});
