// /pages/api/orders/metrics.js
import { getOrdersMetrics } from "../../../data/orders";

export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({
      success: false,
      message: `Método ${req.method} não permitido.`,
    });
  }

  try {
    const data = getOrdersMetrics();

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("Erro em /api/orders/metrics:", err);
    return res.status(500).json({
      success: false,
      message: "Erro ao calcular métricas dos pedidos.",
    });
  }
}
