import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/portal";
import { PageIntro } from "@/components/portal-ui";
export const Route = createFileRoute("/termos")({
  head: () => pageHead("Termos de uso"),
  component: Info,
});
function Info() {
  return (
    <div className="site-width info-page">
      <PageIntro
        eyebrow="USO RESPONSÁVEL"
        title="Termos de uso"
        description="Orientações para navegar no PACE360."
      />
      <h2>Edição demonstrativa</h2>
      <p>
        Os textos e eventos identificados como exemplos não constituem notícias reais, resultados de
        provas ou oferta de inscrições. Imagens ilustrativas podem ser geradas por IA.
      </p>
      <h2>Fontes e eventos</h2>
      <p>
        Datas, regulamentos e inscrições de eventos reais devem ser confirmados diretamente com as
        organizações. Conteúdos editoriais não substituem orientação médica ou esportiva individual.
      </p>
      <h2>Direitos e publicação</h2>
      <p>
        A publicação de textos e imagens deve respeitar direitos autorais e permissões de uso. Estes
        termos são iniciais e precisam da revisão do responsável antes do lançamento público.
      </p>
    </div>
  );
}
