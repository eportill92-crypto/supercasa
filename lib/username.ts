// Reglas del @usuario público (User.profileSlug): minúsculas, números y guion bajo, 3-20
// caracteres. Es único (constraint en la BD) pero sí se puede cambiar cuando se quiera —
// a diferencia de otros slugs de la app (Tastelist.shareSlug), este es visible como identidad
// de la persona, no un link desechable.
const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidUsername(value: string): boolean {
  return USERNAME_REGEX.test(value);
}

export function suggestUsername(name: string | null, email: string): string {
  const base = (name || email.split("@")[0])
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 20);
  return base.length >= 3 ? base : `usuario${Math.floor(1000 + Math.random() * 9000)}`;
}
