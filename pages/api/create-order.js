// pages/api/create-order.js

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Método não permitido" });
  }

  const body = req.body || {};

  if (!body.externalOrderId || !body.customerCode) {
    return res.status(400).json({
      status: "ERROR",
      message: "Parâmetros obrigatórios ausentes: externalOrderId, customerCode",
    });
  }

  // Simula geração de ID interno de pedido do Protheus
  const internalOrderId = Math.floor(Math.random() * 900000 + 100000).toString();

  return res.status(201).json({
    status: "OK",
    internalOrderId,
    initialStatus: "RECEBIDO",
    receivedAt: new Date().toISOString(),
    echo: {
      externalOrderId: body.externalOrderId,
      customerCode: body.customerCode,
      paymentMethod: body.paymentMethod || null,
      items: body.items || [],
    },
  });
}
