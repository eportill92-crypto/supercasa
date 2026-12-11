import { TASTELIST_COVER_COLORS, isTastelistCoverColor } from "@/lib/tastelist-colors";

const SIZE_CLASSES = {
  sm: "h-12 w-12 text-xl rounded-xl",
  md: "h-16 w-16 text-2xl rounded-2xl",
  lg: "h-28 w-28 text-5xl rounded-3xl",
} as const;

// Portada generada de una Tastelist: un color del manual de marca + un emoji — ver
// lib/tastelist-colors.ts. Sustituye a una foto subida, que el proyecto no soporta todavía.
export default function TastelistCover({
  emoji,
  color,
  size = "md",
}: {
  emoji: string;
  color: string;
  size?: keyof typeof SIZE_CLASSES;
}) {
  const bg = TASTELIST_COVER_COLORS[isTastelistCoverColor(color) ? color : "brand"];
  return (
    <span
      className={`flex shrink-0 items-center justify-center text-white ${SIZE_CLASSES[size]}`}
      style={{ background: bg }}
    >
      {emoji}
    </span>
  );
}
