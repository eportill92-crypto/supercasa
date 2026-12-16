import { redirect } from "next/navigation";

// Ajustes se dividió en tres páginas (Cuenta familiar, Dirección y pago, Contraseña y
// seguridad) — esta ruta se deja como redirect para no romper enlaces guardados de antes.
export default function AjustesRedirect() {
  redirect("/familia");
}
