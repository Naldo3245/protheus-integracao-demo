// pages/api-design.jsx
  import Layout from "../components/Layout";

  const createOrderRequest = `POST /api/create-order
Content-Type: application/json

{
  "externalOrderId": "WEB-102938",
  "customerCode": "000123",
  "paymentMethod": "CARTAO",
  "items": [
    {
      "productCode": "SH-001",
      "quantity": 3,
      "unitPrice": 25.90
    }
  ]
}`;

  const createOrderResponse = `HTTP/1.1 201 Created
Content-Type: application/json

{
  "status": "OK",
  "internalOrderId": "123456",
  "initialStatus": "RECEBIDO",
  "receivedAt": "2025-12-04T09:12:00Z"
}`;

  export default function ApiDesignPage() {
    return (
      <Layout>
        <h1 className="page-title">Design das APIs de Integração</h1>
        <p className="page-subtitle">
          Exemplo de contratos REST usados para integrar pedidos de canais externos com o ERP
          Protheus.
        </p>

        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-header">
            <div>
              <div className="card-tag">Entrada de pedido</div>
              <div className="card-title">POST /api/create-order</div>
            </div>
          </div>
          <div className="card-body">
            <h2 className="section-title">Request</h2>
            <pre>{createOrderRequest}</pre>

            <h2 className="section-title">Response (sucesso)</h2>
            <pre>{createOrderResponse}</pre>

            <p className="section-text">
              Na prática, este endpoint seria exposto pelo Protheus (via REST) e consumido por
              e-commerce, força de vendas, apps móveis ou qualquer outro canal que gere pedidos.
            </p>
          </div>
        </div>
      </Layout>
    );
  }
