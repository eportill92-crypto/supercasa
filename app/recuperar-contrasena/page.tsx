import Link from "next/link";
import { ChispaLogo } from "@/components/ChispaLogo";

// Página puente: el diseño ya incluye el link "¿Olvidaste tu contraseña?" en login, pero
// recuperar por correo requiere un proveedor de email (Resend, SES...) que esta app todavía
// no tiene configurado. Por ahora explica la alternativa real (cambiarla ya autenticado, o
// pedir ayuda) en vez de simular un flujo que no envía nada.
export default function RecuperarContrasenaPage() {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-4 py-16 text-center">
      <ChispaLogo className="h-11 w-11 text-brand" />
      <h1 className="font-logo text-2xl font-bold">Recuperar tu contraseña</h1>
      <p className="text-sm text-ink-soft">
        Por ahora no enviamos correos de recuperación automáticos. Si ya tienes una sesión
        iniciada, puedes cambiar tu contraseña desde{" "}
        <Link href="/seguridad" className="font-bold text-brand underline">
          Contraseña y seguridad
        </Link>
        . Si no puedes entrar, escríbenos y te ayudamos a recuperar el acceso.
      </p>
      <Link href="/login" className="btn-secondary">
        ← Volver a iniciar sesión
      </Link>
    </div>
  );
}
