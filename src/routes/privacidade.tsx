import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/portal";
import { PageIntro } from "@/components/portal-ui";
export const Route = createFileRoute("/privacidade")({
  head: () => pageHead("Política de privacidade"),
  component: Info,
});
function Info() {
  return (
    <div className="site-width info-page">
      <PageIntro
        eyebrow="SEUS DADOS"
        title="Política de privacidade"
        description="Informações sobre os dados utilizados pelo PACE360."
      />
      <h2>Preferência regional</h2>
      <p>
        Quando você escolhe uma região, guardamos essa preferência no armazenamento do portal. Um
        identificador aleatório em um cookie essencial permite recuperar a seleção em visitas
        futuras. Você pode alterar a seleção ou apagar os cookies do navegador.
      </p>
      <h2>Contas</h2>
      <p>
        As contas usam e-mail e senha para autenticação. Somente usuários autorizados podem acessar
        a administração. Não coletamos pagamentos nem usamos rastreadores de publicidade nesta
        versão.
      </p>
      <h2>Antes do lançamento</h2>
      <p>
        Esta é uma política inicial para a edição demonstrativa. Identificação do responsável, canal
        de contato, prazos de retenção e procedimentos para exercício de direitos devem ser
        revisados antes da publicação pública.
      </p>
    </div>
  );
}
