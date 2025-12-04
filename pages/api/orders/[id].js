// /pages/api/orders/[id].js
import { getOrderById, updateOrder } from "../../../data/orders";

export default function handler(req, res) {
  const {
    query: { id },
    method,
  } = req;

  // Validação básica do ID
  if (!id || typeof id !== "string") {
    return res.status(400).json({
      success: false,
      message: "Parâmetro 'id' é obrigatório e deve ser uma string.",
    });
  }

  try {
    switch (method) {
      case "GET": {
        const order = getOrderById(id);

        if (!order) {
          return res.status(404).json({
            success: false,
            message: "Pedido não encontrado.",
          });
        }

        return res.status(200).json({
          success: true,
          data: order,
        });
      }

      case "PUT":
      case "PATCH": {
        const contentType = req.headers["content-type"] || "";

        if (!contentType.includes("application/json")) {
          return res.status(415).json({
            success: false,
            message:
              "Content-Type inválido. Utilize 'application/json' para atualizar o pedido.",
          });
        }

        const body = req.body || {};

        // Protege contra tentativa de alterar o ID
        if ("id" in body) {
          delete body.id;
        }

        const updated = updateOrder(id, body);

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
      }

      default: {
        res.setHeader("Allow", ["GET", "PUT", "PATCH"]);
        return res.status(405).json({
          success: false,
          message: `Método ${method} não é permitido para este recurso.`,
        });
      }
    }
  } catch (error) {
    console.error("Erro em /api/orders/[id]:", error);

    return res.status(500).json({
      success: false,
      message: "Erro interno ao processar a requisição.",
      // Em produção geralmente não expõe details, mas aqui pode ajudar na demo:
      details: process.env.NODE_ENV !== "production" ? String(error) : undefined,
    });
  }
}
