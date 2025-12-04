// pages/api/create-order.js

import { createOrder } from "../../data/orders";

export default function handler(req, res) {
  const { method } = req;

  // Permite apenas POST
  if (method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({
      success: false,
      error: "METHOD_NOT_ALLOWED",
      message: `Método ${method} não é permitido para este recurso.`,
    });
  }

  // Validação de Content-Type
  const contentType = req.headers["content-type"] || "";
  if (!contentType.includes("application/json")) {
    return res.status(415).json({
      success: false,
      error: "UNSUPPORTED_MEDIA_TYPE",
      message: "Content-Type inválido. Utilize 'application/json' na requisição.",
    });
  }

  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};

    const {
      externalOrderId,
      customerCode,
      paymentMethod,
      items: rawItems,
    } = body;

    // Garante que temos pelo menos um item
    const items = Array.isArray(rawItems) ? rawItems : [];
    const firstItem = items[0] || {};

    const productCode = firstItem.productCode || body.productCode || "";
    const qtyRaw =
      firstItem.quantity != null ? firstItem.quantity : body.quantity || 0;
    const unitPriceRaw =
      firstItem.unitPrice != null ? firstItem.unitPrice : body.unitPrice || 0;

    const quantity = Number(qtyRaw || 0);

    // Normaliza preço (aceita número ou string "25,90")
    const unitPrice = Number(
      String(unitPriceRaw || "0").replace(".", "").replace(",", ".")
    );

    // Se vier totalValue no body, prioriza; senão calcula
    const totalValueBody = body.totalValue;
    const totalValue =
      typeof totalValueBody === "number" && !Number.isNaN(totalValueBody)
        ? totalValueBody
        : quantity * unitPrice;

    // Monta items finais (coerentes com o "banco" em memória)
    const normalizedItems =
      items.length > 0
        ? items.map((it) => ({
            productCode: it.productCode || "",
            quantity: Number(it.quantity || 0),
            unitPrice: Number(
              String(it.unitPrice || "0")
                .replace(".", "")
                .replace(",", ".")
            ),
          }))
        : [
            {
              productCode,
              quantity,
              unitPrice,
            },
          ];

    // Cria registro no "banco" em memória (data/orders.js)
    const orderRecord = createOrder({
      orderNumber: externalOrderId || undefined,
      customer: customerCode || "Cliente não informado",
      totalValue: Number.isNaN(totalValue) ? 0 : totalValue,
      status: "RECEBIDO", // alinhado com pipeline e tela /pipeline
      channel: "E-COMMERCE",
      items: normalizedItems,
      rawPayload: body,
    });

    // Resposta amigável para a demo
    return res.status(201).json({
      success: true,
      message: "Pedido recebido (simulação). Integração com Protheus concluída.",
      received: {
        externalOrderId,
        customerCode,
        paymentMethod,
        items: normalizedItems,
        totalValue: orderRecord.totalValue,
      },
      orderRecord, // registro salvo no "banco" em memória
    });
  } catch (error) {
    console.error("Erro em /api/create-order:", error);

    return res.status(500).json({
      success: false,
      error: "ERRO_INESPERADO",
      message: "Erro interno ao processar o pedido.",
      details:
        process.env.NODE_ENV !== "production"
          ? String(error?.message || error)
          : undefined,
    });
  }
}
