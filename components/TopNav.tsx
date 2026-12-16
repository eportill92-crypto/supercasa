"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Inicio", match: ["/"] },
  { href: "/lista-compra", label: "Súper", match: ["/lista-compra", "/pedir-super", "/basicos-hogar"] },
  { href: "/buscar", label: "Buscar", match: ["/buscar"] },
  { href: "/menu-semanal", label: "Semana", match: ["/menu-semanal"] },
  { href: "/recetas", label: "Recetas", match: ["/recetas", "/tastelists"] },
];

// Nav horizontal del escritorio para usuarios con sesión — reemplaza el menú hamburguesa como
// navegación principal (ese ahora es solo para la cuenta, ver AccountMenu). El link activo se
// resalta con una píldora oscura, igual que en los mockups. Mismos 4 verbos que BottomTabBar.
export default function TopNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/bienvenida")) return null;

  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {LINKS.map((link) => {
        const active = link.match.some((m) => (m === "/" ? pathname === "/" : pathname.startsWith(m)));
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              active ? "bg-ink text-white" : "text-ink-soft hover:bg-black/5 hover:text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
