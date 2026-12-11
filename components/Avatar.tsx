import { TASTELIST_COVER_COLORS, isTastelistCoverColor } from "@/lib/tastelist-colors";

const SIZE_CLASSES = {
  xs: "h-5 w-5 text-[10px]",
  sm: "h-6 w-6 text-xs",
  md: "h-8 w-8 text-sm",
} as const;

export function initialOf(name: string | null, email: string) {
  return (name || email || "?").trim().charAt(0).toUpperCase();
}

// Círculo con la inicial del nombre (o correo) — el mismo patrón que ya usa el menú de cuenta
// (components/AccountMenu.tsx), reutilizado para marcar "quién agregó esto" en listas
// compartidas de la cuenta familiar. `color` es el profileColor del perfil (Fase 3) — mismo
// manual de marca que las portadas de Tastelist; por default usa el morado de siempre.
export default function Avatar({
  name,
  email,
  color = "brand",
  size = "sm",
  className = "",
}: {
  name: string | null;
  email: string;
  color?: string;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}) {
  const bg = TASTELIST_COVER_COLORS[isTastelistCoverColor(color) ? color : "brand"];
  return (
    <span
      title={name ?? email}
      style={{ background: bg }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-extrabold text-white ${SIZE_CLASSES[size]} ${className}`}
    >
      {initialOf(name, email)}
    </span>
  );
}

// Dos o más avatares encimados (ej. un producto que agregó más de una persona).
export function AvatarStack({
  people,
  size = "sm",
}: {
  people: { name: string | null; email: string; profileColor?: string }[];
  size?: keyof typeof SIZE_CLASSES;
}) {
  return (
    <span className="inline-flex -space-x-1.5">
      {people.map((p, i) => (
        <Avatar key={i} name={p.name} email={p.email} color={p.profileColor} size={size} className="ring-2 ring-white" />
      ))}
    </span>
  );
}
