"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/pedir-super", label: "Pedir el súper" },
  { href: "/lista-compra", label: "Mi lista" },
  { href: "/menu-semanal", label: "Mi semana" },
  { href: "/recetas", label: "Recetario" },
];

// Nav horizontal del escritorio para usuarios con sesión — reemplaza el menú hamburguesa como
// navegación principal (ese ahora es solo para la cuenta, ver AccountMenu). El link activo se
// resalta con una píldora oscura, igual que en los mockups.
export default function TopNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/bienvenida")) return null;

  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {LINKS.map((link) => {
        const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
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
