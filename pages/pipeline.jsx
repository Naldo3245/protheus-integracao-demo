// /pages/pipeline.jsx
import Layout from "../components/Layout";

const STATUSES = [
  {
    key: "RECEBIDO",
    label: "Recebido",
    desc: "Pedido recebido via API externa (e-commerce, app, força de vendas).",
  },
  {
    key: "EM_ANALISE_CREDITO",
    label: "Em análise de crédito",
    desc: "Financeiro avalia limite, condição de pagamento e restrições.",
  },
  {
    key: "APROVADO",
    label: "Aprovado",
    desc: "Pedido liberado para separação e faturamento.",
  },
  {
    key: "EM_SEPARACAO",
    label: "Em separação",
    desc: "Estoque prepara e confere os itens do pedido.",
  },
  {
    key: "FATURADO",
    label: "Faturado",
    desc: "Nota fiscal emitida e título gerado no financeiro.",
  },
  {
    key: "EM_TRANSPORTE",
    label: "Em transporte",
    desc: "Pedido entregue à transportadora ou frota própria.",
  },
  {
    key: "ENTREGUE",
    label: "Entregue",
    desc: "Cliente recebeu o pedido e o fluxo é finalizado.",
  },
  {
    key: "CANCELADO",
    label: "Cancelado",
    desc: "Pedido cancelado em alguma etapa do processo.",
  },
];

export default function PipelinePage() {
  return (
    <Layout>
      <h1 className="page-title">Etapas do Pedido</h1>
      <p className="page-subtitle">
        Visão conceitual das etapas do pedido integrado ao Protheus, desde a
        entrada via API até a entrega ao cliente. Esta tela funciona como um
        mapa do fluxo que o ERP irá orquestrar.
      </p>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-tag">Fluxo de negócio</div>
            <div className="card-title">Linha do tempo do pedido</div>
          </div>
        </div>

        <div className="card-body">
          <div className="timeline">
            {STATUSES.map((s, idx) => (
              <div
                key={s.key}
                className={
                  "timeline-item" +
                  (idx === 0 ? " active" : "") // primeira etapa destacada
                }
              >
                <div className="timeline-status">{s.label}</div>
                <div className="timeline-desc">{s.desc}</div>
              </div>
            ))}
          </div>

          <p className="section-text" style={{ marginTop: 16 }}>
            Na prática, este fluxo pode ser controlado por campos
            customizados no Protheus (por exemplo:{" "}
            <code>C5_XSTATUS</code> no cabeçalho do pedido) e atualizado
            automaticamente conforme as áreas de Crédito, Estoque,
            Faturamento e Logística avançam cada etapa.
          </p>
        </div>
      </div>
    </Layout>
  );
}
