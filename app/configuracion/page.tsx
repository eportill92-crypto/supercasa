import { redirect } from "next/navigation";

// Configuración se dividió en varias páginas (Mi perfil, Mis súpers, Cuenta familiar,
// Dirección y pago, Contraseña y seguridad) — esta ruta se deja como redirect para no romper
// enlaces guardados de antes.
export default function ConfiguracionRedirect() {
  redirect("/mi-perfil");
}
