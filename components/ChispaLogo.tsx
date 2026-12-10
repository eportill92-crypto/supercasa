// El logo "Chispa" del Manual de Identidad: casa de línea con una chispa (estrella de 4 puntas)
// adentro. Ambos paths están trazados directamente del arte de la página 4 del manual
// ("04 · Logotipo") — contorno extraído por color y vectorizado, no dibujado a mano — para
// respetar sus proporciones exactas (ángulo del techo, grosor del trazo, forma de la chispa).
// Sobre fondo blanco la chispa SIEMPRE va en Violeta Eléctrico (#8A4FE8), nunca del mismo color
// que la casa. Sobre un fondo de color (el panel oscuro de login/registro) se usa `monochrome`,
// que vuelve la chispa currentColor para que todo el logo quede en un solo tono claro.
export function ChispaLogo({
  className,
  monochrome,
}: {
  className?: string;
  monochrome?: boolean;
}) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
      <path
        d="M 37.21 39.00 L 10.71 39.00 L 10.09 38.69 L 9.66 38.09 L 9.71 21.43 L 23.38 9.09 L 24.27 9.00 L 24.89 9.31 L 38.20 21.43 L 38.34 37.74 L 37.98 38.53 L 37.21 39.00 Z M 35.45 36.10 L 12.48 36.12 L 12.50 22.67 L 24.00 12.41 L 35.45 22.76 L 35.45 36.10 Z"
        fill="currentColor"
        fillRule="evenodd"
      />
      <path
        d="M 23.96 32.97 L 23.36 30.29 L 22.87 29.23 L 22.38 28.56 L 21.56 27.83 L 20.77 27.39 L 19.48 26.95 L 17.69 26.57 L 19.08 26.33 L 20.63 25.84 L 21.61 25.31 L 22.34 24.66 L 22.91 23.87 L 23.36 22.89 L 23.96 20.21 L 24.55 22.89 L 25.00 23.87 L 25.57 24.66 L 26.30 25.31 L 27.28 25.84 L 28.83 26.33 L 30.23 26.57 L 28.43 26.95 L 27.15 27.39 L 26.35 27.83 L 25.53 28.56 L 25.04 29.23 L 24.55 30.29 L 23.96 32.97 Z"
        fill={monochrome ? "currentColor" : "#8a4fe8"}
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
