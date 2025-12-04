// /components/Layout.jsx
import Link from "next/link";

export default function Layout({ children }) {
  return (
    <div className="layout-root">
      <header className="layout-header">
        <div className="layout-header-inner">
          {/* Marca / Título do produto */}
          <div className="brand">
            <span>PROTHEUS · INTEGRAÇÃO</span>
            <span>Etapa Pedido · Naldo</span>
          </div>

          {/* Lado direito: indicador ERP + menu */}
          <div className="layout-header-right">
            {/* Indicador ERP em “tempo real” (conceitual) */}
            <div className="erp-indicator">
              <span className="erp-indicator-dot" />
              <div className="erp-indicator-text">
                <span className="erp-indicator-title">ERP Protheus</span>
                <span className="erp-indicator-status">
                  Online · Latência 32 ms
                </span>
              </div>
            </div>

            {/* Navegação principal com ícones */}
            <nav className="nav-links">
              {/* Visão geral */}
              <Link href="/" className="nav-link">
                <span className="nav-link-icon">
                  <span className="nav-icon-pill nav-icon-home" />
                </span>
                <span className="nav-link-label">Visão geral</span>
              </Link>

              {/* Etapa Pedido – destaque */}
              <Link href="/pipeline" className="nav-link nav-link-highlight">
                <span className="nav-link-icon nav-icon-step-group">
                  <span className="nav-icon-step nav-icon-step-1" />
                  <span className="nav-icon-step nav-icon-step-2" />
                  <span className="nav-icon-step nav-icon-step-3" />
                </span>
                <span className="nav-link-label">Etapa Pedido</span>
              </Link>

              {/* Pedidos */}
              <Link href="/orders" className="nav-link">
                <span className="nav-link-icon">
                  <span className="nav-icon-pill nav-icon-list" />
                </span>
                <span className="nav-link-label">Pedidos</span>
              </Link>

              {/* Monitor */}
              <Link href="/orders-dashboard" className="nav-link">
                <span className="nav-link-icon">
                  <span className="nav-icon-pill nav-icon-monitor" />
                </span>
                <span className="nav-link-label">Monitor</span>
              </Link>

              {/* APIs */}
              <Link href="/api-design" className="nav-link">
                <span className="nav-link-icon">
                  <span className="nav-icon-pill nav-icon-api" />
                </span>
                <span className="nav-link-label">APIs</span>
              </Link>

              {/* ADVPL / TLPP */}
              <Link href="/advpl" className="nav-link">
                <span className="nav-link-icon">
                  <span className="nav-icon-pill nav-icon-code" />
                </span>
                <span className="nav-link-label">ADVPL / TLPP</span>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="layout-main">{children}</main>

      <footer className="layout-footer">
        Demonstração de integração Protheus · Criado por Naldo
      </footer>
    </div>
  );
}
