// /pages/orders-dashboard.jsx
import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { ORDER_STATUSES } from "../data/orders";

const STATUS_LABELS = {
  RECEBIDO: "Recebido",
  EM_ANALISE_CREDITO: "Em análise de crédito",
  APROVADO: "Aprovado",
  EM_SEPARACAO: "Em separação",
  FATURADO: "Faturado",
  EM_TRANSPORTE: "Em transporte",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
  ERRO_INTEGRACAO: "Erro de integração",
};

// Status que vamos exibir nas barras 3D
const PIPELINE_STATUS = [
  "RECEBIDO",
  "EM_ANALISE_CREDITO",
  "EM_SEPARACAO",
  "EM_TRANSPORTE",
  "ENTREGUE",
];

export default function OrdersDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  async function fetchOrders() {
    try {
      setLoading(true);
      const res = await fetch("/api/orders");
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || "Erro ao carregar pedidos.");
      }

      setOrders(json.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  /** ===============================
   * KPIs + distribuições em memória
   * =============================== */
  const kpis = useMemo(() => {
    const total = orders.length;

    const finished = orders.filter((o) => o.status === "ENTREGUE").length;
    const open = total - finished;

    // Contagem por canal
    const byChannel = orders.reduce((acc, o) => {
      const key = o.channel || "OUTROS";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    // Contagem por status (pipeline)
    const byStatus = orders.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {});

    return {
      total,
      finished,
      open,
      byChannel,
      byStatus,
    };
  }, [orders]);

  // Maior volume de status para usar como referência nas barras
  const maxStatusCount = useMemo(() => {
    if (!kpis.byStatus) return 0;
    let max = 0;
    PIPELINE_STATUS.forEach((st) => {
      const v = kpis.byStatus[st] || 0;
      if (v > max) max = v;
    });
    return max || 1;
  }, [kpis.byStatus]);

  /** ===============================
   * Curva de tendência (analytics)
   * =============================== */
  const trendPoints = useMemo(() => {
    if (!orders.length) return [];

    // Agrupa por dia de criação
    const byDay = orders.reduce((acc, o) => {
      if (!o.createdAt) return acc;
      const d = new Date(o.createdAt);
      if (Number.isNaN(d.getTime())) return acc;

      const key = d.toISOString().substring(0, 10); // YYYY-MM-DD
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const entries = Object.entries(byDay)
      .sort(([d1], [d2]) => (d1 < d2 ? -1 : 1))
      .map(([day, total]) => {
        const [y, m, d] = day.split("-");
        return {
          key: day,
          label: `${d}/${m}`,
          total,
        };
      });

    return entries;
  }, [orders]);

  const trendSvg = useMemo(() => {
    const pts = trendPoints;
    if (!pts.length) return null;

    const width = 100;
    const height = 40;
    const paddingTop = 5;
    const paddingBottom = 5;
    const usableHeight = height - paddingTop - paddingBottom;

    const maxTotal = pts.reduce(
      (max, p) => (p.total > max ? p.total : max),
      0
    );
    const normalizer = maxTotal || 1;
    const stepX = pts.length === 1 ? 0 : width / (pts.length - 1);

    const coords = pts.map((p, index) => {
      const x = stepX * index;
      const ratio = p.total / normalizer;
      const y = height - paddingBottom - ratio * usableHeight;
      return { x, y };
    });

    const path =
      "M " +
      coords
        .map((c) => `${c.x.toFixed(2)} ${c.y.toFixed(2)}`)
        .join(" L ");

    return {
      width,
      height,
      path,
      coords,
    };
  }, [trendPoints]);

  /** ===============================
   * Mini-log de eventos ERP (console)
   * =============================== */
  const eventLog = useMemo(() => {
    if (!orders.length) return [];

    const sorted = [...orders].sort((a, b) => {
      const da = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const db = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return db - da;
    });

    return sorted.slice(0, 6); // últimos 6 eventos
  }, [orders]);

  function formatDateTime(dt) {
    if (!dt) return "-";
    const d = new Date(dt);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleString("pt-BR");
  }

  return (
    <Layout>
      <h1 className="page-title">Monitor de Integração</h1>
      <p className="page-subtitle">
        Visão consolidada dos pedidos integrados, por status, canal e tempo de
        processamento (SLA conceitual).
      </p>

      {/* ===== LINHA SUPERIOR DE CARDS ===== */}
      <div className="monitor-grid">
        {/* Visão geral */}
        <div className="monitor-card monitor-card-main">
          <div className="monitor-card-header">
            <div className="card-tag">Resumo</div>
            <div className="card-title">Visão geral da integração</div>
          </div>

          <div className="monitor-kpi-row">
            <div className="monitor-kpi">
              <span className="monitor-kpi-label">Total de pedidos</span>
              <span className="monitor-kpi-value">{kpis.total}</span>
            </div>

            <div className="monitor-kpi">
              <span className="monitor-kpi-label">Em aberto</span>
              <span className="monitor-kpi-value">{kpis.open}</span>
            </div>

            <div className="monitor-kpi">
              <span className="monitor-kpi-label">Finalizados (ENTREGUE)</span>
              <span className="monitor-kpi-value">{kpis.finished}</span>
            </div>
          </div>
        </div>

        {/* Pedidos por canal */}
        <div className="monitor-card monitor-card-side">
          <div className="monitor-card-header">
            <div className="card-tag">Canais</div>
            <div className="card-title">Pedidos por canal</div>
          </div>

          <div className="monitor-channel-list">
            {Object.keys(kpis.byChannel || {}).length === 0 && (
              <p className="small-text">Nenhum pedido encontrado.</p>
            )}

            {Object.entries(kpis.byChannel || {}).map(([channel, qty]) => (
              <div key={channel} className="monitor-channel-item">
                <span className="monitor-channel-label">{channel}</span>
                <span className="monitor-channel-value">{qty}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== BARRAS 3D DE PIPELINE ===== */}
      <div className="monitor-card monitor-card-full">
        <div className="monitor-card-header monitor-card-header-actions">
          <div>
            <div className="card-tag">Pipeline</div>
            <div className="card-title">Distribuição por status</div>
          </div>
          <button
            className="btn-primary monitor-refresh-btn"
            onClick={fetchOrders}
            disabled={loading}
          >
            {loading ? "Atualizando..." : "Atualizar"}
          </button>
        </div>

        <div className="monitor-3d-wrapper">
          {PIPELINE_STATUS.map((statusKey) => {
            const count = kpis.byStatus?.[statusKey] || 0;
            const percent = (count / maxStatusCount) * 100;
            const width = count === 0 ? 0 : Math.max(percent, 12); // mínimo visual

            return (
              <div key={statusKey} className="monitor-3d-row">
                <div className="monitor-3d-label">
                  <span>{STATUS_LABELS[statusKey]}</span>
                  <span className="monitor-3d-qty">
                    {count} pedido{count === 1 ? "" : "s"}
                  </span>
                </div>

                <div className="monitor-3d-track">
                  <div
                    className="monitor-3d-fill"
                    style={{ width: `${width}%` }}
                  >
                    <div className="monitor-3d-glow" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ===== ANALYTICS – CURVA DE TENDÊNCIA ===== */}
      <div className="monitor-card monitor-card-full">
        <div className="monitor-card-header monitor-card-header-actions">
          <div>
            <div className="card-tag">Analytics</div>
            <div className="card-title">
              Curva de pedidos (últimos dias de integração)
            </div>
          </div>
        </div>

        {(!trendPoints || trendPoints.length === 0) && (
          <p className="small-text">
            Ainda não há dados suficientes para exibir a curva de tendência.
          </p>
        )}

        {trendSvg && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              flexWrap: "wrap",
            }}
          >
            {/* Sparkline */}
            <svg
              viewBox={`0 0 ${trendSvg.width} ${trendSvg.height}`}
              preserveAspectRatio="none"
              style={{
                flex: 1,
                minHeight: 90,
                maxWidth: "100%",
                borderRadius: 12,
                background:
                  "linear-gradient(to bottom, rgba(15,23,42,0.9), rgba(15,23,42,0.4))",
                border: "1px solid #1f2937",
              }}
            >
              {/* Linha da curva */}
              <path
                d={trendSvg.path}
                fill="none"
                stroke="#22c55e"
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {/* Pontos */}
              {trendSvg.coords.map((c, idx) => (
                <circle
                  key={idx}
                  cx={c.x}
                  cy={c.y}
                  r={1.4}
                  fill="#22c55e"
                  stroke="#0f172a"
                  strokeWidth="0.6"
                />
              ))}
            </svg>

            {/* Legenda lateral da curva */}
            <div style={{ minWidth: 160 }}>
              <p className="small-text" style={{ marginBottom: 6 }}>
                Distribuição de pedidos por dia:
              </p>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {trendPoints.map((p) => (
                  <li
                    key={p.key}
                    style={{
                      fontSize: "0.8rem",
                      color: "#d1d5db",
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <span>{p.label}</span>
                    <span style={{ color: "#22c55e", fontWeight: 600 }}>
                      {p.total}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* ===== MINI-LOG DE EVENTOS ERP ===== */}
      <div className="monitor-card monitor-card-full">
        <div className="monitor-card-header monitor-card-header-actions">
          <div>
            <div className="card-tag">Eventos</div>
            <div className="card-title">Últimos movimentos do ERP</div>
          </div>
        </div>

        {(!eventLog || eventLog.length === 0) && (
          <p className="small-text">
            Nenhum evento registrado ainda nesta sessão de integração.
          </p>
        )}

        {eventLog && eventLog.length > 0 && (
          <div
            style={{
              fontSize: "0.8rem",
              borderRadius: 10,
              border: "1px solid #111827",
              background:
                "radial-gradient(circle at top left, #020617, #020617)",
              padding: 10,
              maxHeight: 220,
              overflowY: "auto",
            }}
          >
            {eventLog.map((o, idx) => (
              <div
                key={o.id + idx}
                style={{
                  padding: "6px 8px",
                  borderBottom:
                    idx === eventLog.length - 1
                      ? "none"
                      : "1px solid #1f2937",
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                      color: "#9ca3af",
                    }}
                  >
                    {o.id} · {o.orderNumber}
                  </span>
                  <span
                    style={{
                      padding: "2px 8px",
                      borderRadius: 999,
                      border: "1px solid #1f2937",
                      backgroundColor: "rgba(15,23,42,0.9)",
                      color: "#e5e7eb",
                      fontSize: "0.7rem",
                    }}
                  >
                    {STATUS_LABELS[o.status] || o.status}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 8,
                    color: "#9ca3af",
                  }}
                >
                  <span>
                    Cliente:{" "}
                    <strong style={{ color: "#e5e7eb" }}>
                      {o.customer || "—"}
                    </strong>
                  </span>
                  <span>
                    Atualizado:{" "}
                    <strong style={{ color: "#e5e7eb" }}>
                      {formatDateTime(o.updatedAt || o.createdAt)}
                    </strong>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
