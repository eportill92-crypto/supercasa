import { redirect } from "next/navigation";

// Configuración se dividió en tres páginas (Mi perfil, Mis súpers, Ajustes) — esta ruta se
// deja como redirect para no romper enlaces guardados de antes.
export default function ConfiguracionRedirect() {
  redirect("/ajustes");
}
