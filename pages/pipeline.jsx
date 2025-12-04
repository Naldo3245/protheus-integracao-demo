// pages/pipeline.jsx
import Layout from "../components/Layout";

const STATUSES = [
  { key: "RECEBIDO", label: "Recebido", desc: "Pedido recebido via API externa." },
  { key: "EM_ANALISE_CREDITO", label: "Em análise de crédito", desc: "Financeiro avalia limite e situação do cliente." },
  { key: "APROVADO", label: "Aprovado", desc: "Pedido liberado para separação." },
  { key: "EM_SEPARACAO", label: "Em separação", desc: "Estoque prepara os itens do pedido." },
  { key: "FATURADO", label: "Faturado", desc: "Nota fiscal emitida no Protheus." },
  { key: "EM_TRANSPORTE", label: "Em transporte", desc: "Pedido entregue à transportadora." },
  { key: "ENTREGUE", label: "Entregue", desc: "Pedido finalizado com sucesso." },
  { key: "CANCELADO", label: "Cancelado", desc: "Pedido cancelado em alguma etapa." },
];

export default function PipelinePage() {
  return (
    <Layout>
      <h1 className="page-title">Pipeline do Pedido</h1>
      <p className="page-subtitle">
        Exemplo de fluxo de status de um pedido integrado ao Protheus, da entrada via API
        até a entrega ao cliente.
      </p>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-tag">Fluxo de negócio</div>
            <div className="card-title">Etapas do pedido</div>
          </div>
        </div>
        <div className="card-body">
          <div className="timeline">
            {STATUSES.map((s, idx) => (
              <div
                key={s.key}
                className={
                  "timeline-item" + (idx === 0 ? " active" : "")
                }
              >
                <div className="timeline-status">{s.label}</div>
                <div className="timeline-desc">{s.desc}</div>
              </div>
            ))}
          </div>

          <p className="section-text" style={{ marginTop: 16 }}>
            Este pipeline pode ser controlado por campos customizados no Protheus (ex.:{" "}
            <code>C5_XSTATUS</code> no cabeçalho de pedidos), com atualização automática
            conforme o processo avança (crédito, estoque, faturamento, transporte etc.).
          </p>
        </div>
      </div>
    </Layout>
  );
}
