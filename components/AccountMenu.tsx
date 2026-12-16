"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { logoutAction } from "@/lib/actions/auth";
import type { HouseholdType } from "@/lib/actions/household";

type Item = { href: string; label: string; icon: React.ReactNode; subtitle: string; badge?: string };

const ICONS = {
  perfil: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />,
  editar: <path d="M4 20h4l10.5-10.5a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0L4 16v4Zm10-14 3 3" />,
  pedidos: (
    <path d="M4 5h11v10H4ZM15 9h3l2 3v3h-5ZM7 20a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
  ),
  tienda: (
    <path d="M4 10 5.5 4h13L20 10M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9M4 10h16M9 20v-6h6v6" />
  ),
  direccion: <path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Zm0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />,
  seguridad: (
    <path d="M12 3 4 6v5c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6Z" />
  ),
  hogar: (
    <path d="M4 11.5 12 4l8 7.5M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9" />
  ),
};

const TYPE_LABEL: Record<HouseholdType, string> = {
  familia: "Familia",
  roommies: "Roommies",
  pareja: "Pareja",
  otro: "Otro",
};

function buildSections(supersBadge: string): { label: string; items: Item[] }[] {
  return [
    {
      label: "TU ACTIVIDAD",
      items: [
        { href: "/pedidos", label: "Pedidos", icon: ICONS.pedidos, subtitle: "Historial y seguimiento" },
        { href: "/mis-supers", label: "Mis súpers", icon: ICONS.tienda, subtitle: "Cuenta de tu súper", badge: supersBadge },
      ],
    },
    {
      label: "CUENTA",
      items: [
        { href: "/direccion-y-pago", label: "Dirección y pago", icon: ICONS.direccion, subtitle: "Entrega, pago y pedido automático" },
        { href: "/seguridad", label: "Contraseña y seguridad", icon: ICONS.seguridad, subtitle: "Cómo inicias sesión" },
      ],
    },
  ];
}

export default function AccountMenu({
  name,
  email,
  supersConnected,
  profileSlug,
  household,
}: {
  name: string | null;
  email: string;
  supersConnected: boolean;
  profileSlug: string | null;
  household: { name: string; type: HouseholdType; memberCount: number } | null;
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
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/45" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 top-16 mx-auto flex max-h-[calc(100vh-4rem)] w-full max-w-md flex-col overflow-y-auto rounded-b-3xl bg-white shadow-2xl">
            <div className="flex items-center gap-3 border-b border-black/5 px-5 py-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-extrabold text-white">
                {initial}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{name || "Tu cuenta"}</div>
                <div className="truncate text-xs text-ink-soft">{email}</div>
              </div>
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
              <div className="mb-3 grid grid-cols-2 gap-2">
                {profileSlug && (
                  <Link
                    href={`/perfil/${profileSlug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-full border-2 border-black/10 px-3 py-2.5 text-sm font-bold"
                  >
                    Ver perfil
                  </Link>
                )}
                <Link
                  href="/mi-perfil"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-mint px-3 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-mint-dark"
                >
                  Editar perfil
                </Link>
              </div>

              <Link
                href="/familia"
                onClick={() => setOpen(false)}
                className="mb-3 flex items-center gap-3 rounded-2xl bg-black/[0.03] px-4 py-3"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-text">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {ICONS.hogar}
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  {household ? (
                    <>
                      <span className="block truncate font-bold text-ink">{household.name}</span>
                      <span className="block text-xs text-ink-soft">
                        {TYPE_LABEL[household.type]} · {household.memberCount}{" "}
                        {household.memberCount === 1 ? "integrante" : "integrantes"}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="block font-bold text-ink">Cuenta familiar</span>
                      <span className="block text-xs text-ink-soft">Compártela con tu hogar</span>
                    </>
                  )}
                </div>
                <span className="shrink-0 text-sm font-bold text-brand">{household ? "Gestionar" : "Crear"}</span>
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
