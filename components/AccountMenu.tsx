"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { logoutAction } from "@/lib/actions/auth";

type Item = { href: string; label: string; icon: React.ReactNode; subtitle: string; badge?: string };

const ICONS = {
  inicio: (
    <path d="M4 11.5 12 4l8 7.5M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9" />
  ),
  lista: (
    <path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1ZM6 6h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1Zm3 6 2 2 4-4" />
  ),
  pedidos: (
    <path d="M4 5h11v10H4ZM15 9h3l2 3v3h-5ZM7 20a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
  ),
  tienda: (
    <path d="M4 10 5.5 4h13L20 10M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9M4 10h16M9 20v-6h6v6" />
  ),
  semana: (
    <path d="M7 3v3M17 3v3M4 9h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z" />
  ),
  recetas: <path d="M6 4h9a3 3 0 0 1 3 3v13H8a2 2 0 0 1-2-2Zm0 0v12a2 2 0 0 0 2 2h10" />,
  ajustes: (
    <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8-3a7.97 7.97 0 0 0-.2-1.8l2.1-1.6-2-3.4-2.5 1a8 8 0 0 0-3.1-1.8L14 2h-4l-.3 2.4a8 8 0 0 0-3.1 1.8l-2.5-1-2 3.4 2.1 1.6A7.97 7.97 0 0 0 4 12c0 .6.07 1.2.2 1.8l-2.1 1.6 2 3.4 2.5-1a8 8 0 0 0 3.1 1.8L10 22h4l.3-2.4a8 8 0 0 0 3.1-1.8l2.5 1 2-3.4-2.1-1.6c.13-.6.2-1.2.2-1.8Z" />
  ),
};

function buildSections(supersBadge: string): { label: string; items: Item[] }[] {
  return [
    {
      label: "TU SÚPER",
      items: [
        { href: "/", label: "Inicio", icon: ICONS.inicio, subtitle: "Tu resumen de hoy" },
        { href: "/lista-compra", label: "Mi lista", icon: ICONS.lista, subtitle: "Lo que falta en casa" },
        { href: "/pedidos", label: "Pedidos", icon: ICONS.pedidos, subtitle: "Historial y seguimiento" },
        { href: "/mis-supers", label: "Mis súpers", icon: ICONS.tienda, subtitle: "Cuenta de tu súper", badge: supersBadge },
      ],
    },
    {
      label: "TU COMIDA",
      items: [
        { href: "/menu-semanal", label: "Mi semana", icon: ICONS.semana, subtitle: "Planea tus comidas" },
        { href: "/recetas", label: "Recetario", icon: ICONS.recetas, subtitle: "Tus recetas y las base" },
      ],
    },
    {
      label: "CUENTA",
      items: [
        { href: "/ajustes", label: "Ajustes", icon: ICONS.ajustes, subtitle: "Pago, dirección y contraseña" },
      ],
    },
  ];
}

export default function AccountMenu({
  name,
  email,
  supersConnected,
}: {
  name: string | null;
  email: string;
  supersConnected: boolean;
}) {
  const SECTIONS = buildSections(supersConnected ? "La Comer" : "Conectar");
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const initial = (name || email || "?").trim().charAt(0).toUpperCase();

  // El header usa backdrop-blur, que convierte al header en el "containing block" de
  // cualquier descendiente position:fixed (lo mismo que transform/filter) — por eso el
  // menú se veía encogido dentro del header en vez de cubrir toda la pantalla. Renderizarlo
  // en un portal directo a <body> lo saca de ese contexto por completo.
  useEffect(() => setMounted(true), []);

  const menu = open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/45" onClick={() => setOpen(false)} />
          <div className="relative flex h-full w-[340px] max-w-[88vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center gap-3 border-b border-black/5 px-5 py-5">
              <Link
                href="/mi-perfil"
                onClick={() => setOpen(false)}
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-extrabold text-white">
                  {initial}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold">{name || "Tu cuenta"}</div>
                  <div className="truncate text-xs text-ink-soft">{email}</div>
                </div>
              </Link>
              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={() => setOpen(false)}
                className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-black/5"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4">
              <Link
                href="/pedir-super"
                onClick={() => setOpen(false)}
                className="mb-4 flex items-center justify-center gap-2 rounded-full bg-mint px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-mint-dark"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
                </svg>
                Pedir el súper
              </Link>

              {SECTIONS.map((section, i) => (
                <div key={i} className={i > 0 ? "mt-3 border-t border-black/5 pt-3" : undefined}>
                  <div className="px-2 pb-1 text-[10.5px] font-extrabold uppercase tracking-wide text-ink-soft/80">
                    {section.label}
                  </div>
                  {section.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-2xl px-2 py-2.5 text-sm transition hover:bg-black/5"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-text">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          {item.icon}
                        </svg>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold text-ink">{item.label}</span>
                        <span className="block truncate text-xs text-ink-soft">{item.subtitle}</span>
                      </span>
                      {item.badge && (
                        <span className="shrink-0 rounded-full bg-mint-light px-2 py-0.5 text-[10px] font-extrabold text-mint-text">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              ))}
            </div>

            <form action={logoutAction} className="border-t border-black/5 px-5 py-4">
              <button type="submit" className="text-sm font-bold text-berry-text">
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
  );

  return (
    <>
      <button
        type="button"
        aria-label="Abrir menú de cuenta"
        onClick={() => setOpen(true)}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-extrabold text-white shadow-sm transition hover:bg-brand-dark"
      >
        {initial}
      </button>

      {mounted && menu && createPortal(menu, document.body)}
    </>
  );
}
