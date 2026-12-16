"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONS: Record<string, React.ReactNode> = {
  inicio: (
    <path d="M4 11.5 12 4l8 7.5M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9" />
  ),
  pedir: (
    <path d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
  ),
  lista: (
    <path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1ZM6 6h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1Zm3 6 2 2 4-4" />
  ),
  semana: (
    <path d="M7 3v3M17 3v3M4 9h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z" />
  ),
  recetas: (
    <path d="M6 4h9a3 3 0 0 1 3 3v13H8a2 2 0 0 1-2-2Zm0 0v12a2 2 0 0 0 2 2h10" />
  ),
};

const TABS = [
  { href: "/", label: "Inicio", icon: "inicio", match: ["/"] },
  { href: "/lista-compra", label: "Súper", icon: "pedir", match: ["/lista-compra", "/pedir-super", "/basicos-hogar"] },
  { href: "/menu-semanal", label: "Semana", icon: "semana", match: ["/menu-semanal"] },
  { href: "/recetas", label: "Recetas", icon: "recetas", match: ["/recetas", "/tastelists"] },
];

// Barra inferior fija para móvil (navegación simplificada, Fase A): 4 verbos de uso diario.
// Lo que no se usa a diario (Pedidos, Mis súpers, Dirección y pago, Contraseña, Cuenta
// familiar) vive en el menú de perfil (ver AccountMenu.tsx) para no repetirse aquí.
export default function BottomTabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/bienvenida")) return null;

  function renderTab(tab: (typeof TABS)[number]) {
    const active = tab.match.some((m) => (m === "/" ? pathname === "/" : pathname.startsWith(m)));
    return (
      <Link
        key={tab.href}
        href={tab.href}
        className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${
          active ? "text-brand" : "text-ink-soft"
        }`}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {ICONS[tab.icon]}
        </svg>
        {tab.label}
      </Link>
    );
  }

  const searchActive = pathname.startsWith("/buscar");

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-black/10 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      {renderTab(TABS[0])}
      {renderTab(TABS[1])}
      <Link
        href="/buscar"
        className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${
          searchActive ? "text-brand" : "text-ink-soft"
        }`}
      >
        <span
          className={`-mt-6 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg ring-4 ring-white transition ${
            searchActive ? "bg-brand-dark" : "bg-brand"
          }`}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </span>
        Buscar
      </Link>
      {renderTab(TABS[2])}
      {renderTab(TABS[3])}
    </nav>
  );
}
