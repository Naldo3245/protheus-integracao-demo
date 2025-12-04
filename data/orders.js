// /data/orders.js

// Lista de status possíveis (alinhados com a tela /pipeline)
export const ORDER_STATUSES = [
  "RECEBIDO",
  "EM_ANALISE_CREDITO",
  "APROVADO",
  "EM_SEPARACAO",
  "FATURADO",
  "EM_TRANSPORTE",
  "ENTREGUE",
  "CANCELADO",
  "ERRO_INTEGRACAO",
];

// "Banco" em memória (para demo / PoC)
// Em produção isso seria um banco real (SQL, Mongo, etc.)
const now = new Date().toISOString();

let orders = [
  {
    id: "PED-0001",
    orderNumber: "WEB-102938",
    customer: "Cliente E-commerce",
    totalValue: 259.9,
    status: "RECEBIDO",
    createdAt: now,
    updatedAt: now,
    channel: "E-COMMERCE",
  },
  {
    id: "PED-0002",
    orderNumber: "APP-778899",
    customer: "Cliente Mobile",
    totalValue: 499.0,
    status: "EM_ANALISE_CREDITO",
    createdAt: now,
    updatedAt: now,
    channel: "APP",
  },
  {
    id: "PED-0003",
    orderNumber: "LOJA-552211",
    customer: "Cliente Loja Física",
    totalValue: 129.9,
    status: "EM_SEPARACAO",
    createdAt: now,
    updatedAt: now,
    channel: "LOJA_FISICA",
  },
  {
    id: "PED-0004",
    orderNumber: "WEB-556677",
    customer: "Cliente Transporte",
    totalValue: 799.5,
    status: "EM_TRANSPORTE",
    createdAt: now,
    updatedAt: now,
    channel: "E-COMMERCE",
  },
  {
    id: "PED-0005",
    orderNumber: "WEB-889900",
    customer: "Cliente Entregue",
    totalValue: 59.9,
    status: "ENTREGUE",
    createdAt: now,
    updatedAt: now,
    channel: "E-COMMERCE",
  },
];

// Gera um ID simples para pedidos novos
function generateId() {
  const base = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `PED-${base}-${rand}`;
}

/**
 * Lista pedidos com filtros opcionais
 * @param {{ status?: string, search?: string }} params
 */
export function listOrders(params = {}) {
  const { status, search } = params;

  let result = [...orders];

  if (status && status !== "TODOS") {
    result = result.filter((o) => o.status === status);
  }

  if (search && search.trim()) {
    const term = search.trim().toLowerCase();
    result = result.filter(
      (o) =>
        o.id.toLowerCase().includes(term) ||
        o.orderNumber.toLowerCase().includes(term) ||
        (o.customer || "").toLowerCase().includes(term)
    );
  }

  // Ordena por data (mais recente primeiro)
  result.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return result;
}

/**
 * Busca um pedido pelo ID
 */
export function getOrderById(id) {
  return orders.find((o) => o.id === id) || null;
}

/**
 * Cria um novo pedido
 */
export function createOrder(payload = {}) {
  const now = new Date().toISOString();

  const id = payload.id || generateId();

  const order = {
    id,
    orderNumber: payload.orderNumber || id,
    customer: payload.customer || "Cliente não informado",
    totalValue: Number(payload.totalValue || 0),
    status: ORDER_STATUSES.includes(payload.status)
      ? payload.status
      : "RECEBIDO", // status padrão
    channel: payload.channel || "E-COMMERCE",
    items: payload.items || [],
    createdAt: now,
    updatedAt: now,
    rawPayload: payload.rawPayload || null, // se quiser guardar o JSON original
  };

  orders.push(order);
  return order;
}

/**
 * Atualiza um pedido inteiro (PUT)
 */
export function updateOrder(id, changes = {}) {
  const existing = getOrderById(id);
  if (!existing) return null;

  const updated = {
    ...existing,
    ...changes,
    updatedAt: new Date().toISOString(),
  };

  orders = orders.map((o) => (o.id === id ? updated : o));
  return updated;
}

/**
 * Atualiza somente o status do pedido
 */
export function updateOrderStatus(id, status) {
  if (!ORDER_STATUSES.includes(status)) {
    throw new Error("STATUS_INVALIDO");
  }

  const existing = getOrderById(id);
  if (!existing) return null;

  const updated = {
    ...existing,
    status,
    updatedAt: new Date().toISOString(),
  };

  orders = orders.map((o) => (o.id === id ? updated : o));
  return updated;
}

/**
 * Métricas avançadas da integração
 * - total de pedidos
 * - pedidos por status
 * - pedidos por canal
 * - quantidade em aberto vs finalizados
 * - tempo médio de processamento de pedidos ENTREGUE
 */
export function getOrdersMetrics() {
  const now = Date.now();
  const metrics = {
    totalOrders: orders.length,
    byStatus: {},
    byChannel: {},
    openOrders: 0,
    closedOrders: 0,
    avgProcessingTimeMinutes: null,
  };

  let deliveredCount = 0;
  let deliveredTotalMs = 0;

  for (const o of orders) {
    // Por status
    metrics.byStatus[o.status] = (metrics.byStatus[o.status] || 0) + 1;

    // Por canal
    metrics.byChannel[o.channel] = (metrics.byChannel[o.channel] || 0) + 1;

    const createdMs = o.createdAt ? new Date(o.createdAt).getTime() : now;
    const updatedMs = o.updatedAt ? new Date(o.updatedAt).getTime() : now;

    // Aberto x fechado (considera ENTREGUE ou CANCELADO como "fechado")
    const isClosed = o.status === "ENTREGUE" || o.status === "CANCELADO";
    if (isClosed) {
      metrics.closedOrders += 1;
    } else {
      metrics.openOrders += 1;
    }

    // Tempo médio de processamento de pedidos entregues
    if (o.status === "ENTREGUE") {
      deliveredCount += 1;
      deliveredTotalMs += Math.max(updatedMs - createdMs, 0);
    }
  }

  if (deliveredCount > 0 && deliveredTotalMs > 0) {
    const avgMinutes = deliveredTotalMs / deliveredCount / 1000 / 60;
    metrics.avgProcessingTimeMinutes = Number(avgMinutes.toFixed(2));
  }

  return metrics;
}
