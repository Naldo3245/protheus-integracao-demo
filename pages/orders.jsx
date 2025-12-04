// /pages/orders.jsx
import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { ORDER_STATUSES } from "../data/orders";

// Rótulos exibidos na interface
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

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("TODOS");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchOrders() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (statusFilter !== "TODOS") params.append("status", statusFilter);
      if (search.trim()) params.append("search", search.trim());

      const url = "/api/orders" + (params.toString() ? `?${params}` : "");

      const res = await fetch(url);
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || "Erro ao carregar pedidos.");
      }

      setOrders(json.data || []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Erro inesperado ao carregar pedidos.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  async function handleChangeStatus(id, newStatus) {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/orders/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || "Erro ao atualizar status.");
      }

      await fetchOrders();
    } catch (err) {
      console.error(err);
      setError(err.message || "Erro ao atualizar status.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSimulateStep(id) {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/simulate-erp-step", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || "Erro ao avançar etapa.");
      }

      await fetchOrders();
    } catch (err) {
      console.error(err);
      setError(err.message || "Erro ao avançar etapa.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <h1 className="page-title">Relação de Pedidos</h1>
      <p className="page-subtitle">
        Gestão completa dos pedidos recebidos na integração.
      </p>

      {/* FILTROS */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <div className="card-tag">Consulta</div>
            <div className="card-title">Filtros de Pesquisa</div>
          </div>
        </div>

        <div className="card-body">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 16,
              alignItems: "center",
            }}
          >
            <div>
              <label className="field-label">Status</label>
              <select
                className="field-input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ padding: 8, borderRadius: 8 }}
              >
                <option value="TODOS">Todos</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st] || st}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ minWidth: 240 }}>
              <label className="field-label">Buscar</label>
              <input
                className="field-input"
                type="text"
                placeholder="ID, pedido ou cliente"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ padding: 8, borderRadius: 8 }}
              />
            </div>

            <div style={{ marginTop: 22 }}>
              <button className="btn-primary" onClick={fetchOrders}>
                Buscar
              </button>
            </div>
          </div>

          {error && (
            <p style={{ color: "#ff6b6b", marginTop: 12 }}>{error}</p>
          )}
        </div>
      </div>

      {/* LISTA */}
      <div className="card">
        <div className="card-header" style={{ marginBottom: 8 }}>
          <div>
            <div className="card-tag">Pedidos</div>
            <div className="card-title">Resultados ({orders.length})</div>
          </div>
        </div>

        <div className="card-body">
          {loading && <p>Carregando...</p>}

          {!loading && orders.length === 0 && (
            <p>Nenhum pedido encontrado com os filtros aplicados.</p>
          )}

          {!loading && orders.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "separate",
                  borderSpacing: "0 8px",
                  fontSize: ".85rem",
                }}
              >
                <thead>
                  <tr style={{ textAlign: "left", color: "#9ca3af" }}>
                    <th style={{ padding: "8px 12px" }}>ID</th>
                    <th style={{ padding: "8px 12px" }}>Número</th>
                    <th style={{ padding: "8px 12px" }}>Cliente</th>
                    <th style={{ padding: "8px 12px" }}>Canal</th>
                    <th style={{ padding: "8px 12px" }}>Valor total</th>
                    <th style={{ padding: "8px 12px" }}>Status</th>
                    <th style={{ padding: "8px 12px" }}>ERP</th>
                    <th style={{ padding: "8px 12px" }}>Criação</th>
                    <th style={{ padding: "8px 12px" }}>Atualização</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((o) => (
                    <tr
                      key={o.id}
                      style={{
                        background: "#111827",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.25)",
                      }}
                    >
                      <td style={{ padding: "12px" }}>{o.id}</td>
                      <td style={{ padding: "12px" }}>{o.orderNumber}</td>
                      <td style={{ padding: "12px" }}>{o.customer}</td>
                      <td style={{ padding: "12px" }}>{o.channel}</td>

                      <td style={{ padding: "12px" }}>
                        {o.totalValue != null
                          ? o.totalValue.toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })
                          : "-"}
                      </td>

                      {/* SELECT STATUS */}
                      <td style={{ padding: "12px", minWidth: 160 }}>
                        <select
                          className="field-input"
                          value={o.status}
                          onChange={(e) =>
                            handleChangeStatus(o.id, e.target.value)
                          }
                          style={{ padding: 6, borderRadius: 8 }}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {STATUS_LABELS[st] || st}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* BOTÃO ERP */}
                      <td style={{ padding: "12px", minWidth: 130 }}>
                        <button
                          className="btn-primary"
                          style={{
                            padding: "6px 12px",
                            fontSize: ".8rem",
                            borderRadius: 8,
                          }}
                          onClick={() => handleSimulateStep(o.id)}
                        >
                          Avançar etapa
                        </button>
                      </td>

                      <td style={{ padding: "12px" }}>
                        {o.createdAt
                          ? new Date(o.createdAt).toLocaleString("pt-BR")
                          : "-"}
                      </td>

                      <td style={{ padding: "12px" }}>
                        {o.updatedAt
                          ? new Date(o.updatedAt).toLocaleString("pt-BR")
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
