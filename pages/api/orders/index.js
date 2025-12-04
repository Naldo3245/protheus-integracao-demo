// /pages/api/orders/index.js
import { listOrders, createOrder } from "../../../data/orders";

export default function handler(req, res) {
  const { method } = req;

  try {
    switch (method) {
      case "GET": {
        const { status, search } = req.query || {};

        const data = listOrders({
          status: status || undefined,
          search: search || undefined,
        });

        return res.status(200).json({
          success: true,
          data,
        });
      }

      case "POST": {
        const contentType = req.headers["content-type"] || "";

        // Requisições JSON obrigatórias
        if (!contentType.includes("application/json")) {
          return res.status(415).json({
            success: false,
            message:
              "Content-Type inválido. Utilize 'application/json' para criar um pedido.",
          });
        }

        // Extração segura do corpo
        const payload = req.body && typeof req.body === "object" ? req.body : {};

        let order;
        try {
          order = createOrder(payload);
        } catch (error) {
          console.error("Erro ao criar pedido:", error);
          return res.status(400).json({
            success: false,
            message: "Erro ao criar pedido.",
          });
        }

        return res.status(201).json({
          success: true,
          data: order,
        });
      }

      default: {
        res.setHeader("Allow", ["GET", "POST"]);
        return res.status(405).json({
          success: false,
          message: `Método ${method} não permitido.`,
        });
      }
    }
  } catch (error) {
    console.error("Erro inesperado na rota /api/orders:", error);
    return res.status(500).json({
      success: false,
      message: "Erro interno ao processar a requisição.",
    });
  }
}
