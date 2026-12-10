"use client";

import { useEffect, useState } from "react";
import { ChispaLogo } from "./ChispaLogo";

// Animación de apertura para usuarios con sesión iniciada: unos "productos" (chips con los
// colores del manual de marca, no emoji) vuelan desde los bordes y se meten al logo Chispa,
// que va reaccionando a cada uno hasta rebotar al final. Vive en el layout raíz, así que solo
// se monta una vez por carga real de la app (abrir desde el ícono, recargar) — no se repite al
// navegar entre páginas, porque el layout no se vuelve a montar en esos casos.

// Los íconos de las fichas son los de la hoja "Iconografía" del manual (Despensa, Lista,
// Carrito, Pedido, Recetas, Ofertas, Refri, Caducidad) — mismo trazo fino que ya usa
// BottomTabBar (viewBox 24, strokeWidth ~1.8-2, currentColor), no emoji ni íconos inventados.
type Glyph = "despensa" | "lista" | "carrito" | "pedido" | "recetas" | "ofertas" | "refri" | "caducidad";

const GLYPHS: Record<Glyph, React.ReactNode> = {
  despensa: <path d="M4 8h16M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M9 13h6" />,
  lista: <path d="M7 4h10a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM9 3h6v2H9Zm0 8 2 2 4-4" />,
  // mismo trazo que el ícono "Pedir" de BottomTabBar, para que el carrito sea consistente en toda la app
  carrito: <path d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />,
  pedido: <path d="M3 7h11v9H3ZM14 10h4l3 3v3h-7v-6ZM7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />,
  recetas: <path d="M5 11h14a1 1 0 0 1 1 1 5 5 0 0 1-5 5H9a5 5 0 0 1-5-5 1 1 0 0 1 1-1ZM9 8c0-1 .8-2 .8-3M12 8c0-1 .8-2 .8-3M15 8c0-1 .8-2 .8-3" />,
  ofertas: <path d="M12 3h7a1 1 0 0 1 1 1v7l-9 9-8-8ZM17 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />,
  refri: <path d="M12 2v20M3 7l18 10M3 17 21 7" />,
  caducidad: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l4 2" />,
};

const ITEMS: { glyph: Glyph; bg: string; dark?: boolean; x: number; y: number; rot: number; delay: number }[] = [
  { glyph: "despensa", bg: "#5b2366", x: -150, y: -100, rot: -20, delay: 0 },
  { glyph: "lista", bg: "#8a4fe8", x: 160, y: -80, rot: 15, delay: 110 },
  { glyph: "carrito", bg: "#6e1f45", x: -170, y: 70, rot: -12, delay: 220 },
  { glyph: "pedido", bg: "#2a1422", x: 150, y: 110, rot: 18, delay: 330 },
  { glyph: "recetas", bg: "#b7d1ea", dark: true, x: -100, y: -170, rot: -8, delay: 440 },
  { glyph: "ofertas", bg: "#e9e1f4", dark: true, x: 110, y: -170, rot: 10, delay: 550 },
  { glyph: "refri", bg: "#8a4fe8", x: -190, y: -10, rot: -16, delay: 660 },
  { glyph: "caducidad", bg: "#b7d1ea", dark: true, x: 190, y: 10, rot: 14, delay: 770 },
];

export default function AppLaunchSplash() {
  const [phase, setPhase] = useState<"playing" | "done">("playing");

  useEffect(() => {
    const t = setTimeout(() => setPhase("done"), 2500);
    return () => clearTimeout(t);
  }, []);

  if (phase === "done") return null;

  return (
    <div className="launch-splash" aria-hidden>
      <style>{`
        .launch-splash {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #f7f3ef;
          animation: ls-fade-out 0.45s ease-out 2.05s forwards;
        }
        .launch-splash .ls-stage {
          position: relative;
          width: 25vw;
          max-width: 110px;
          min-width: 72px;
        }
        .launch-splash .ls-logo {
          position: relative;
          z-index: 2;
          width: 100%;
          height: 100%;
          color: #5b2366;
          animation: ls-logo-react 2.1s ease-out forwards;
          filter: drop-shadow(0 0 0 rgba(90,35,100,0));
        }
        .launch-splash .ls-word {
          margin-top: 18px;
          font-family: var(--font-unbounded);
          font-weight: 700;
          font-size: 1.3rem;
          text-transform: lowercase;
          color: #2a1422;
          opacity: 0;
          transform: translateY(6px);
          animation: ls-word-in 0.35s ease-out 0.05s forwards;
        }
        .launch-splash .ls-item {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 38px;
          height: 38px;
          margin: -19px 0 0 -19px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          box-shadow: 0 6px 16px -6px rgba(42, 20, 34, 0.35);
          animation-name: ls-fly-in;
          animation-duration: 1s;
          animation-timing-function: cubic-bezier(0.25, 0.4, 0.25, 1);
          animation-fill-mode: forwards;
          --tx: 0px;
          --ty: 0px;
          --rot: 0deg;
        }
        .launch-splash .ls-item svg { width: 19px; height: 19px; }
        @keyframes ls-fly-in {
          0% { transform: translate(var(--tx), var(--ty)) rotate(var(--rot)) scale(0.5); opacity: 0; }
          18% { opacity: 1; }
          70% { transform: translate(0, 0) rotate(0deg) scale(1.08); opacity: 1; }
          85% { transform: translate(0, 0) rotate(0deg) scale(0.8); opacity: 1; }
          100% { transform: translate(0, 0) rotate(0deg) scale(0.1); opacity: 0; }
        }
        @keyframes ls-logo-react {
          0%, 3% { transform: scale(1) rotate(0deg); }
          6% { transform: scale(1.1) rotate(-4deg); }
          12% { transform: scale(0.97) rotate(3deg); }
          16% { transform: scale(1) rotate(0deg); }
          /* se repite el mismo "latido" con cada llegada de producto */
          28%, 31% { transform: scale(1) rotate(0deg); }
          34% { transform: scale(1.1) rotate(4deg); }
          40% { transform: scale(0.97) rotate(-3deg); }
          44% { transform: scale(1) rotate(0deg); }
          56%, 59% { transform: scale(1) rotate(0deg); }
          62% { transform: scale(1.1) rotate(-4deg); }
          68% { transform: scale(0.97) rotate(3deg); }
          72% { transform: scale(1) rotate(0deg); }
          /* gran rebote final */
          84% { transform: scale(1) rotate(0deg); }
          90% { transform: scale(1.25) rotate(6deg); }
          95% { transform: scale(0.95) rotate(-3deg); }
          100% { transform: scale(1.05) rotate(0deg); }
        }
        @keyframes ls-word-in {
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes ls-fade-out {
          to { opacity: 0; visibility: hidden; }
        }
        @media (prefers-reduced-motion: reduce) {
          .launch-splash .ls-item { animation: none; opacity: 0; }
          .launch-splash .ls-logo { animation: none; }
          .launch-splash .ls-word { animation: none; opacity: 1; transform: none; }
        }
        /* Esta animación es para la experiencia de "abrir la app" en el celular — en escritorio
           no aplica (ahí no la instalas como PWA de la misma forma), así que arriba de este
           ancho simplemente no se muestra nada. */
        @media (min-width: 1024px) {
          .launch-splash { display: none; }
        }
      `}</style>

      <div className="ls-stage">
        {ITEMS.map((item, i) => (
          <span
            key={i}
            className="ls-item"
            style={{
              background: item.bg,
              color: item.dark ? "#2a1422" : "#fff",
              // @ts-expect-error custom props para la animación, no son propiedades de React
              "--tx": `${item.x}px`,
              "--ty": `${item.y}px`,
              "--rot": `${item.rot}deg`,
              animationDelay: `${item.delay}ms`,
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {GLYPHS[item.glyph]}
            </svg>
          </span>
        ))}

        <ChispaLogo className="ls-logo" />
      </div>
      <span className="ls-word">supercasa</span>
    </div>
  );
}
