// pages/index.jsx
import { useState } from "react";
import Layout from "../components/Layout";

export default function HomePage() {
  const [form, setForm] = useState({
    externalOrderId: "WEB-102938",
    customerCode: "000123",
    paymentMethod: "CARTAO",
    productCode: "SH-001",
    quantity: 3,
    unitPrice: 25.9,
  });

  const [loading, setLoading] = useState(false);
  const [responseJson, setResponseJson] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        name === "quantity" || name === "unitPrice"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setResponseJson(null);

    try {
      const payload = {
        externalOrderId: form.externalOrderId,
        customerCode: form.customerCode,
        paymentMethod: form.paymentMethod,
        items: [
          {
            productCode: form.productCode,
            quantity: Number(form.quantity || 1),
            unitPrice: Number(form.unitPrice || 0),
          },
        ],
      };

      const res = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Erro ao criar pedido");
      } else {
        setResponseJson(data);
      }
    } catch (error) {
      console.error("Erro ao chamar API:", error);
      setErrorMsg("Falha de comunicação com a API.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <h1 className="page-title">Integração de Pedido com Protheus (Simulação)</h1>
      <p className="page-subtitle">
        Exemplo prático de como um pedido externo (e-commerce, vendas, marketplaces)
        poderia ser recebido e processado pelo ERP Protheus via API REST.
      </p>

      <div className="grid-2">
        {/* Formulário */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-tag">Entrada JSON → Protheus</div>
              <div className="card-title">Criar Pedido</div>
            </div>
            <div className="badge">
              <span className="badge-dot" />
              /api/create-order
            </div>
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>externalOrderId</label>
                <input
                  name="externalOrderId"
                  value={form.externalOrderId}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>customerCode</label>
                <input
                  name="customerCode"
                  value={form.customerCode}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>paymentMethod</label>
                <input
                  name="paymentMethod"
                  value={form.paymentMethod}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>productCode</label>
                <input
                  name="productCode"
                  value={form.productCode}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>quantity</label>
                <input
                  type="number"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>unitPrice</label>
                <input
                  type="number"
                  step="0.01"
                  name="unitPrice"
                  value={form.unitPrice}
                  onChange={handleChange}
                />
              </div>

              <button className="btn-primary" disabled={loading}>
                {loading ? "Processando..." : "Enviar Pedido"}
              </button>
            </form>

            {errorMsg && (
              <p style={{ color: "red", marginTop: 10 }}>{errorMsg}</p>
            )}
          </div>
        </div>

        {/* Retorno */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-tag">Resposta do ERP</div>
              <div className="card-title">JSON retornado</div>
            </div>
          </div>

          <div className="card-body">
            {responseJson ? (
              <pre>{JSON.stringify(responseJson, null, 2)}</pre>
            ) : (
              <p className="small-text">
                Envie um pedido para visualizar a resposta simulada do Protheus.
              </p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
