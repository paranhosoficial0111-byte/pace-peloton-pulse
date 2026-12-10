import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/portal";
import { PageIntro } from "@/components/portal-ui";
export const Route = createFileRoute("/sobre")({
  head: () => pageHead("Sobre o PACE360"),
  component: Info,
});
function Info() {
  return (
    <div className="site-width info-page">
      <PageIntro
        eyebrow="UMA PAIXÃO SEM FRONTEIRAS"
        title="Sobre o PACE360"
        description="O mundo dos esportes de resistência em um só lugar."
      />
      <h2>Nossa proposta</h2>
      <p>
        O PACE360 reúne corrida de rua, ciclismo, Duathlon e Triathlon em uma experiência editorial
        dedicada a quem vive em movimento. A página inicial oferece uma visão global; Minha Região
        aproxima a informação de você.
      </p>
      <h2>Transparência editorial</h2>
      <p>
        O portal está em edição demonstrativa. Notícias e eventos de exemplo estão identificados.
        Nenhum resultado inventado é apresentado como real. As imagens demonstrativas foram geradas
        por IA e não representam competições ou atletas reais.
      </p>
      <h2>Informação com origem</h2>
      <p>
        A cobertura real dependerá de fontes confiáveis e autorizadas. Cada notícia deverá informar
        a data, o veículo e o link original.
      </p>
    </div>
  );
}
