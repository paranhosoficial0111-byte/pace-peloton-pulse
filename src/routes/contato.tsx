import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/portal";
import { PageIntro } from "@/components/portal-ui";
export const Route = createFileRoute("/contato")({
  head: () => pageHead("Contato"),
  component: Info,
});
function Info() {
  return (
    <div className="site-width info-page">
      <PageIntro
        eyebrow="FALE COM A REDAÇÃO"
        title="Contato"
        description="Informações sobre o contato e a operação do portal."
      />
      <h2>Contato editorial</h2>
      <p>
        O canal público de contato ainda não foi definido. O e-mail da conta administrativa é usado
        somente para acesso e não será divulgado como canal de atendimento.
      </p>
      <h2>Correções e sugestões</h2>
      <p>
        O canal para sugestões, correções e parcerias será disponibilizado quando o proprietário
        definir o endereço público de atendimento. Nenhuma mensagem é coletada nesta página.
      </p>
    </div>
  );
}
