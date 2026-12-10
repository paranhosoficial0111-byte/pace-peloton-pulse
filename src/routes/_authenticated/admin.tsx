import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  getAdmin,
  saveNews,
  saveEvent,
  deleteContent,
  renameCategory,
  saveSource,
  deleteSource,
} from "@/lib/portal.functions";
import { pageHead, sports, regions, type News, type SportEvent } from "@/lib/portal";
import { PageIntro } from "@/components/portal-ui";
export const Route = createFileRoute("/_authenticated/admin")({
  head: () => pageHead("Painel da redação"),
  component: Admin,
});
function Admin() {
  const fetchAdmin = useServerFn(getAdmin);
  const saveN = useServerFn(saveNews);
  const saveE = useServerFn(saveEvent);
  const deleteFn = useServerFn(deleteContent);
  const rename = useServerFn(renameCategory);
  const saveS = useServerFn(saveSource);
  const deleteS = useServerFn(deleteSource);
  const client = useQueryClient();
  const navigate = useNavigate();
  const admin = useQuery({ queryKey: ["admin"], queryFn: () => fetchAdmin(), retry: false });
  const [tab, setTab] = useState<"news" | "events" | "categories" | "sources">("news");
  const [editing, setEditing] = useState<News | SportEvent | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const refresh = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ["admin"] }),
      client.invalidateQueries({ queryKey: ["portal"] }),
      client.invalidateQueries({ queryKey: ["article"] }),
      client.invalidateQueries({ queryKey: ["event"] }),
    ]);
    setMessage("Alteração salva.");
    setFormOpen(false);
    setEditing(null);
  };
  const newsMutation = useMutation({
    mutationFn: saveN,
    onSuccess: refresh,
    onError: (e) => setMessage(e.message),
  });
  const eventMutation = useMutation({
    mutationFn: saveE,
    onSuccess: refresh,
    onError: (e) => setMessage(e.message),
  });
  const remove = useMutation({
    mutationFn: deleteFn,
    onSuccess: refresh,
    onError: (e) => setMessage(e.message),
  });
  const renameMutation = useMutation({
    mutationFn: rename,
    onSuccess: refresh,
    onError: (e) => setMessage(e.message),
  });
  const sourceMutation = useMutation({
    mutationFn: saveS,
    onSuccess: refresh,
    onError: (e) => setMessage(e.message),
  });
  const sourceDelete = useMutation({
    mutationFn: deleteS,
    onSuccess: refresh,
    onError: (e) => setMessage(e.message),
  });
  const pending = newsMutation.isPending || eventMutation.isPending;
  function open(row: News | SportEvent | null) {
    setEditing(row);
    setImageUrl(row && "image_url" in row ? row.image_url : "");
    setFormOpen(true);
    setMessage("");
  }
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const str = (k: string) => String(f.get(k) ?? "");
    const common = {
      ...(editing ? { id: editing.id } : {}),
      category_id: str("category_id"),
      country: str("country"),
      state: str("state"),
      city: str("city"),
      is_demo: f.has("is_demo"),
    };
    if (tab === "news") {
      newsMutation.mutate({
        data: {
          ...common,
          title: str("title"),
          summary: str("summary"),
          body: str("body"),
          region: str("region"),
          source: str("source"),
          source_url: str("source_url"),
          image_url: imageUrl,
          published_at: new Date(str("published_at")).toISOString(),
          featured: f.has("featured"),
          published: f.has("published"),
        },
      });
    } else
      eventMutation.mutate({
        data: {
          ...common,
          name: str("name"),
          description: str("description"),
          event_date: str("event_date"),
          official_url: str("official_url"),
        },
      });
  }
  const n = editing && "title" in editing ? editing : null;
  const event = editing && "name" in editing ? editing : null;
  async function signOut() {
    await client.cancelQueries();
    client.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="site-width">
      <PageIntro
        eyebrow="ÁREA ADMINISTRATIVA"
        title="Painel da redação"
        description="Gerencie notícias, eventos e a organização editorial do PACE360."
      />
      <button className="button outline" onClick={signOut}>
        Sair da conta
      </button>
      {admin.isPending && <div className="empty-state">Verificando acesso…</div>}
      {admin.error && (
        <div className="empty-state">
          <h2>Acesso restrito</h2>
          <p>{admin.error.message}</p>
          <p>
            Se este é seu primeiro acesso, confirme o e-mail da conta autorizada e entre novamente.
          </p>
        </div>
      )}
      {admin.data && (
        <>
          <div className="calendar-controls">
            <div className="toggle-group">
              {(
                [
                  { id: "news", label: "Notícias" },
                  { id: "events", label: "Eventos" },
                  { id: "categories", label: "Categorias" },
                  { id: "sources", label: "Fontes" },
                ] as const
              ).map((t) => (
                <button
                  className={`button outline ${tab === t.id ? "selected" : ""}`}
                  key={t.id}
                  onClick={() => {
                    setTab(t.id);
                    setFormOpen(false);
                    setEditing(null);
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {(tab === "news" || tab === "events") && (
              <button className="button primary" onClick={() => open(null)}>
                {tab === "news" ? "Adicionar notícia" : "Cadastrar evento"}
              </button>
            )}
          </div>
          {message && (
            <p className="form-message" role="status">
              {message}
            </p>
          )}
          {formOpen && (
            <form className="admin-form" onSubmit={submit}>
              <h2>
                {editing ? "Editar" : "Adicionar"} {tab === "news" ? "notícia" : "evento"}
              </h2>
              {tab === "news" ? (
                <>
                  <label>
                    Título
                    <input
                      name="title"
                      aria-label="Título da notícia"
                      defaultValue={n?.title}
                      required
                      minLength={5}
                    />
                  </label>
                  <label>
                    Resumo
                    <textarea name="summary" defaultValue={n?.summary} />
                  </label>
                  <label>
                    Texto completo
                    <textarea
                      name="body"
                      aria-label="Texto completo"
                      defaultValue={n?.body}
                      required
                      minLength={10}
                    />
                  </label>
                </>
              ) : (
                <>
                  <label>
                    Nome do evento
                    <input
                      name="name"
                      aria-label="Nome do evento"
                      defaultValue={event?.name}
                      required
                      minLength={5}
                    />
                  </label>
                  <label>
                    Descrição
                    <textarea
                      name="description"
                      defaultValue={event?.description}
                      required
                      minLength={10}
                    />
                  </label>
                </>
              )}
              <div className="form-row">
                <label>
                  Modalidade
                  <select name="category_id" defaultValue={editing?.category_id ?? "corrida"}>
                    {admin.data.categories.map((s) => (
                      <option value={s.id} key={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                {tab === "news" ? (
                  <label>
                    Publicação (horário local)
                    <input
                      name="published_at"
                      type="datetime-local"
                      defaultValue={n?.published_at.slice(0, 16) ?? "2026-12-10T10:00"}
                      required
                    />
                  </label>
                ) : (
                  <label>
                    Data do evento
                    <input
                      name="event_date"
                      type="date"
                      defaultValue={event?.event_date}
                      required
                    />
                  </label>
                )}
              </div>
              {tab === "news" && (
                <label>
                  Região
                  <select name="region" defaultValue={n?.region ?? "Mundo"}>
                    {regions.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </label>
              )}
              <div className="form-row">
                <label>
                  País
                  <input
                    name="country"
                    defaultValue={editing?.country}
                    required={tab === "events"}
                  />
                </label>
                <label>
                  Estado
                  <input name="state" defaultValue={editing?.state} />
                </label>
              </div>
              <label>
                Cidade
                <input name="city" defaultValue={editing?.city} required={tab === "events"} />
              </label>
              {tab === "news" ? (
                <>
                  <label>
                    Fonte / veículo
                    <input
                      name="source"
                      aria-label="Fonte"
                      defaultValue={n?.is_demo ? "Redação PACE360 · Exemplo" : n?.source}
                      required
                    />
                  </label>
                  <label>
                    Link da publicação original
                    <input
                      name="source_url"
                      type="url"
                      defaultValue={n?.source_url ?? ""}
                      placeholder="https://"
                    />
                  </label>
                  <label>
                    Endereço da imagem
                    <input
                      type="text"
                      aria-label="Endereço da imagem"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                    />
                  </label>
                  <label>
                    Enviar imagem (JPG, PNG ou WebP, até 5 MB)
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      aria-label="Enviar imagem"
                      disabled={uploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (
                          file.size > 5 * 1024 * 1024 ||
                          !["image/jpeg", "image/png", "image/webp"].includes(file.type)
                        ) {
                          setMessage("Envie uma imagem JPG, PNG ou WebP de até 5 MB.");
                          return;
                        }
                        setUploading(true);
                        const path = `${crypto.randomUUID()}.${file.type.split("/")[1]}`;
                        const result = await supabase.storage
                          .from("news-images")
                          .upload(path, file);
                        if (result.error) setMessage("Não foi possível enviar a imagem.");
                        else {
                          setImageUrl(`/api/news-image/${path}`);
                          setMessage("Imagem enviada. Salve a notícia para publicá-la.");
                        }
                        setUploading(false);
                      }}
                    />
                  </label>
                  <label className="check-label">
                    <input type="checkbox" name="featured" defaultChecked={n?.featured ?? false} />
                    Destacar na página inicial
                  </label>
                  <label className="check-label">
                    <input type="checkbox" name="published" defaultChecked={n?.published ?? true} />
                    Publicar notícia
                  </label>
                </>
              ) : (
                <label>
                  Site oficial
                  <input
                    name="official_url"
                    type="url"
                    defaultValue={event?.official_url ?? ""}
                    placeholder="https://"
                  />
                </label>
              )}
              <label className="check-label">
                <input type="checkbox" name="is_demo" defaultChecked={editing?.is_demo ?? true} />
                Identificar como conteúdo demonstrativo
              </label>
              <div className="toggle-group">
                <button className="button primary" disabled={pending || uploading}>
                  {pending ? "Salvando…" : "Salvar"}
                </button>
                <button className="button outline" type="button" onClick={() => setFormOpen(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          )}
          {tab === "news" &&
            admin.data.news.map((row) => (
              <div className="admin-row" key={row.id}>
                <div>
                  <strong>{row.title}</strong>
                  <p>
                    {row.published ? "Publicada" : "Rascunho"} ·{" "}
                    {row.is_demo ? "Exemplo" : "Conteúdo real"} ·{" "}
                    {row.featured ? "Destaque" : "Sem destaque"}
                  </p>
                </div>
                <div className="admin-row-actions">
                  <button className="button outline" onClick={() => open(row)}>
                    Editar
                  </button>
                  <button
                    className="button outline"
                    disabled={remove.isPending}
                    onClick={() => {
                      if (window.confirm("Excluir esta notícia?"))
                        remove.mutate({ data: { id: row.id, kind: "news" } });
                    }}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          {tab === "events" &&
            admin.data.events.map((row) => (
              <div className="admin-row" key={row.id}>
                <div>
                  <strong>{row.name}</strong>
                  <p>
                    {row.event_date} · {row.city}
                  </p>
                </div>
                <div className="admin-row-actions">
                  <button className="button outline" onClick={() => open(row)}>
                    Editar
                  </button>
                  <button
                    className="button outline"
                    disabled={remove.isPending}
                    onClick={() => {
                      if (window.confirm("Excluir este evento?"))
                        remove.mutate({ data: { id: row.id, kind: "events" } });
                    }}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          {tab === "categories" && (
            <>
              <div className="reading-info">
                As quatro modalidades são fixas. Você pode ajustar seus nomes de apresentação.
              </div>
              {admin.data.categories.map((c) => (
                <form
                  className="admin-row"
                  key={c.id}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    renameMutation.mutate({ data: { id: c.id, name: String(f.get("name")) } });
                  }}
                >
                  <input
                    aria-label={`Nome da categoria ${c.id}`}
                    name="name"
                    defaultValue={c.name}
                    required
                    minLength={2}
                  />
                  <button className="button primary" disabled={renameMutation.isPending}>
                    Salvar nome
                  </button>
                </form>
              ))}
            </>
          )}
          {tab === "sources" && (
            <>
              <form
                className="admin-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  sourceMutation.mutate({
                    data: {
                      name: String(f.get("name")),
                      kind: f.get("kind") === "api" ? "api" : "rss",
                      url: String(f.get("url")),
                      default_category: String(f.get("default_category")),
                      default_region: String(f.get("default_region")),
                    },
                  });
                }}
              >
                <h2>Cadastrar fonte futura</h2>
                <label>
                  Nome da fonte
                  <input name="name" required minLength={2} />
                </label>
                <label>
                  Tipo
                  <select name="kind">
                    <option value="rss">RSS</option>
                    <option value="api">API</option>
                  </select>
                </label>
                <label>
                  Endereço HTTPS
                  <input name="url" type="url" required placeholder="https://" />
                </label>
                <label>
                  Modalidade padrão
                  <select name="default_category">
                    <option value="">Identificação automática</option>
                    {sports.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Região padrão
                  <select name="default_region">
                    {regions.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </label>
                <p className="reading-info">
                  Cadastrar não conecta nem importa notícias. Não informe chaves privadas aqui; elas
                  devem ficar em Configurações do projeto → Segredos.
                </p>
                <button className="button primary" disabled={sourceMutation.isPending}>
                  Cadastrar fonte
                </button>
              </form>
              {admin.data.sources.map((s) => (
                <div className="admin-row" key={s.id}>
                  <div>
                    <strong>{s.name}</strong>
                    <p>
                      {s.kind.toUpperCase()} · Não conectada · {s.default_region}
                    </p>
                    <p>{s.url}</p>
                  </div>
                  <button
                    className="button outline"
                    disabled={sourceDelete.isPending}
                    onClick={() => {
                      if (window.confirm("Excluir esta fonte?"))
                        sourceDelete.mutate({ data: { id: s.id } });
                    }}
                  >
                    Excluir
                  </button>
                </div>
              ))}
              <div className="reading-info">
                <h2>Integrações de notícias</h2>
                <p>
                  Nenhuma fonte externa está conectada. Os conteúdos atuais são exemplos
                  identificados.
                </p>
                <p>
                  A estrutura armazena fonte, endereço original, modalidade, localização, data e uma
                  chave única para evitar duplicações pelo mesmo link. A conexão automática aguarda
                  a definição de fontes autorizadas ou de um serviço de notícias.
                </p>
                <p>
                  Enquanto isso, publique notícias manualmente com fonte e link original. Use
                  somente textos e imagens que você tem autorização para publicar.
                </p>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
