import { NextResponse } from "next/server";
import { auth } from "@/auth";

const PUBLIC_PATHS = ["/login", "/registro", "/tastelists/", "/perfil/"];

// "/" también es pública: a quien no tiene sesión le mostramos una página informativa en vez
// de mandarlo directo a /login (ver app/page.tsx — ahí decide qué mostrar según la sesión).
// Comparación exacta (no startsWith) para no volver pública toda la app por accidente.
//
// "/tastelists/" (con diagonal, así que "/tastelists" sin más sigue protegida — esa es "Mis
// Tastelists", personal) también es pública: el detalle de una Tastelist necesita responder
// sin sesión para que WhatsApp/redes puedan leer su Open Graph al compartirla (ver
// generateMetadata en app/tastelists/[slug]/page.tsx). La propia página decide ahí adentro si
// muestra el contenido o solo invita a iniciar sesión — no lo decide el middleware.
//
// "/perfil/" (mismo trato, mismo motivo): el perfil público de un usuario.
function isPublicPath(pathname: string) {
  return pathname === "/" || PUBLIC_PATHS.some((p) => pathname.startsWith(p));
}

export default auth((req) => {
  const isPublic = isPublicPath(req.nextUrl.pathname);
  if (!req.auth && !isPublic) {
    const url = new URL("/login", req.nextUrl.origin);
    url.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
});

export const config = {
  // manifest.webmanifest/icon.png/apple-icon.png/sw.js/icons/ también deben quedar fuera: los
  // pide el navegador sin sesión (ej. al evaluar si puede ofrecer "Instalar" la PWA), y sin esta
  // excepción el middleware los redirigía a /login en vez de servir el archivo real, rompiendo
  // la instalación por completo. landing-*.png son las capturas reales de la app que usa la
  // página informativa pública (público/landing-screenshot.png, landing-pedir-super.png, etc.)
  // — mismo problema si no quedan excluidas.
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|manifest.webmanifest|icon.png|apple-icon.png|sw.js|icons/|landing-[^/]+\\.png).*)",
  ],
};
