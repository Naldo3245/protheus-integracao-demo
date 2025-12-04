# Protheus Integração Demo

Projeto conceitual em Next.js para demonstrar um fluxo de integração de pedidos com ERP Protheus (TOTVS).

## Como rodar localmente

```bash
npm install
npm run dev
```

Depois, acesse: http://localhost:3000

## Páginas

- `/` – Visão geral + simulação de criação de pedido via API.
- `/pipeline` – Pipeline/etapas do pedido (Recebido → Crédito → Separação → Faturado...).
- `/api-design` – Documentação das APIs simuladas (contratos JSON).
- `/advpl` – Exemplos de código ADVPL/TLPP equivalentes às integrações.

## Rotas de API simuladas

- `POST /api/create-order` – Simula o recebimento de um pedido externo e gera um `internalOrderId`.

Este projeto é **didático** e não se conecta de fato a um ERP Protheus, mas mostra a visão de arquitetura, contratos de API e código equivalente em ADVPL/TLPP.
