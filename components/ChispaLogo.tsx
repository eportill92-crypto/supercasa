// El logo "Chispa" del Manual de Identidad: una casa de trazo grueso con una chispa (estrella
// de 4 puntas) adentro. Antes usábamos /icon.png (el ícono cuadrado de la PWA, pensado para
// mostrarse sobre su propio fondo morado) recortado en un círculo — por eso en el header se
// veía como una mancha morada en vez del logo de línea que aparece en todos los mockups. Este
// componente dibuja el mismo logo en trazo (stroke=currentColor), para usarse tanto en morado
// sobre fondo claro como en blanco/lavanda sobre el panel oscuro de login.
export function ChispaLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
      <path
        d="M9 22.5 L24 9 L39 22.5 V36.5 A2.5 2.5 0 0 1 36.5 39 H11.5 A2.5 2.5 0 0 1 9 36.5 Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M24.5 16 L26.3 22.3 L32.5 24 L26.3 25.7 L24.5 32 L22.7 25.7 L16.5 24 L22.7 22.3 Z"
        fill="currentColor"
      />
    </svg>
  );
}

// La chispa sola, para las explosiones decorativas grandes (panel oscuro de login/registro,
// bloque de CTA de la landing) — mismo trazo de 4 puntas que la de adentro de la casa.
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden>
      <path d="M50 0 L58 42 L100 50 L58 58 L50 100 L42 58 L0 50 L42 42 Z" fill="currentColor" />
    </svg>
  );
}
