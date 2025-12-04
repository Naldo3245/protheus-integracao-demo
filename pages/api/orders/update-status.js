// /pages/api/orders/update-status.js
import { updateOrderStatus } from "../../../data/orders";

export default function handler(req, res) {
  const { method } = req;

  // Método permitido
  if (method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({
      success: false,
      message: `Método ${method} não permitido.`,
    });
  }

  // Validação do Content-Type
  const contentType = req.headers["content-type"] || "";
  if (!contentType.includes("application/json")) {
    return res.status(415).json({
      success: false,
      message:
        "Content-Type inválido. Utilize 'application/json' para atualizar o status do pedido.",
    });
  }

  // Sanitização do corpo
  const body =
    req.body && typeof req.body === "object"
      ? req.body
      : {};

  const { id, status } = body;

  // Campos obrigatórios
  if (!id || !status) {
    return res.status(400).json({
      success: false,
      message: "Os campos 'id' e 'status' são obrigatórios.",
    });
  }

  try {
    const updated = updateOrderStatus(id, status);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Pedido não encontrado.",
      });
    }

    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    // Status inválido
    if (error.message === "STATUS_INVALIDO") {
      return res.status(400).json({
        success: false,
        message: "Status informado é inválido.",
      });
    }

    console.error("Erro ao atualizar status:", error);
    return res.status(500).json({
      success: false,
      message: "Erro interno ao atualizar o status do pedido.",
    });
  }
}
