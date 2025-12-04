// components/Layout.jsx
import Link from "next/link";

export default function Layout({ children }) {
  return (
    <div className="layout-root">
      <header className="layout-header">
        <div className="layout-header-inner">
          <div className="brand">
            <span>Protheus · Integração</span>
            <span>Pipeline de Pedidos · Naldo</span>
          </div>

          <nav className="nav-links">
            <Link href="/" className="nav-link">
              Visão geral
            </Link>
            <Link href="/pipeline" className="nav-link">
              Pipeline
            </Link>
            <Link href="/api-design" className="nav-link">
              APIs
            </Link>
            <Link href="/advpl" className="nav-link">
              ADVPL / TLPP
            </Link>
          </nav>
        </div>
      </header>

      <main className="layout-main">{children}</main>

      <footer className="layout-footer">
        Demonstração de integração Protheus · Criado por Naldo
      </footer>
    </div>
  );
}
