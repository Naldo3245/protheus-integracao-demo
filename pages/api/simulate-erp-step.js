// /pages/api/simulate-erp-step.js
import { getOrderById, updateOrderStatus } from "../../data/orders";

const PIPELINE_FLOW = [
  "RECEBIDO",
  "EM_ANALISE_CREDITO",
  "APROVADO",
  "EM_SEPARACAO",
  "FATURADO",
  "EM_TRANSPORTE",
  "ENTREGUE",
];

export default function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({
      success: false,
      message: `Método ${req.method} não permitido.`,
    });
  }

  try {
    const { id } = req.body || {};

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Campo 'id' é obrigatório.",
      });
    }

    const order = getOrderById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Pedido não encontrado.",
      });
    }

    // CANCELADOS não avançam
    if (order.status === "CANCELADO") {
      return res.status(400).json({
        success: false,
        message: "Pedidos cancelados não avançam no pipeline.",
      });
    }

    // ERRO não avança
    if (order.status === "ERRO_INTEGRACAO") {
      return res.status(400).json({
        success: false,
        message: "Pedido com erro de integração não avança etapas.",
      });
    }

    // ENTREGUE já finalizado
    if (order.status === "ENTREGUE") {
      return res.status(200).json({
        success: true,
        message: "Pedido já está finalizado.",
        data: order,
      });
    }

    // Valida se está no pipeline
    const idx = PIPELINE_FLOW.indexOf(order.status);
    if (idx === -1) {
      return res.status(400).json({
        success: false,
        message: `O status atual (${order.status}) não participa do pipeline.`,
      });
    }

    const nextStatus = PIPELINE_FLOW[idx + 1];

    const updated = updateOrderStatus(id, nextStatus);

    return res.status(200).json({
      success: true,
      message: `Pedido avançado de ${order.status} → ${nextStatus}`,
      previousStatus: order.status,
      newStatus: nextStatus,
      data: updated,
    });
  } catch (err) {
    console.error("ERRO simulate-erp-step:", err);

    return res.status(500).json({
      success: false,
      message: "Erro inesperado ao avançar etapa.",
      details: String(err.message || err),
    });
  }
}
