import type { Metadata, Viewport } from "next";
import { DM_Sans, Instrument_Serif, Unbounded, Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/auth";
import RegisterServiceWorker from "@/components/RegisterServiceWorker";
import AccountMenu from "@/components/AccountMenu";
import { hasLacomerCredentials } from "@/lib/actions/settings";
import "./globals.css";

// Tipografías del Manual de Identidad v1.0: DM Sans para texto y UI, Instrument Serif
// (editorial, condensada) para títulos — ver globals.css (--font-sans / --font-serif) y la
// regla global que aplica el serif a h1/h2 en toda la app. El logotipo "Chispa" que elegimos
// (pág. 4 del manual) va emparejado ahí con la tipografía C: Unbounded — geométrica y
// expandida — así que el wordmark "supercasa" usa esa, no DM Sans.
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SuperCasa",
  description: "Planeación semanal, recetario y pedidos automáticos a tu supermercado.",
  appleWebApp: {
    // Le dice a iOS que al agregarla a pantalla de inicio abra en modo app (sin la barra del
    // navegador) en vez de como un simple acceso directo a Safari.
    capable: true,
    title: "SuperCasa",
    statusBarStyle: "default",
  },
};

// La app solo tiene tema claro por ahora. Sin esto, algunos navegadores móviles (ej. "Forzar
// oscuro" de Chrome en Android) reinterpretan los colores fijos de la página y dejan texto
// invisible sobre fondo negro. themeColor pinta la barra de estado/título del navegador (y de
// la app instalada) del azul de marca en vez del gris/blanco por default.
export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#5b2366",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth();
  const supersConnected = session?.user ? (await hasLacomerCredentials()).configured : false;

  return (
    <html
      lang="es"
      className={`${dmSans.variable} ${instrumentSerif.variable} ${unbounded.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cream text-ink">
        <RegisterServiceWorker />
        <header className="sticky top-0 z-10 border-b border-black/5 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-6 py-4 sm:px-10 lg:px-16">
            <Link href="/" className="flex shrink-0 items-center gap-2.5 text-2xl font-extrabold tracking-tight">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full">
                <Image src="/icon.png" alt="" width={40} height={40} />
              </span>
              <span className="lowercase font-logo font-bold">supercasa</span>
            </Link>
            <div className="flex shrink-0 items-center gap-6 text-sm">
              {session?.user ? (
                <AccountMenu
                  name={session.user.name ?? null}
                  email={session.user.email ?? ""}
                  supersConnected={supersConnected}
                />
              ) : (
                <>
                  <Link href="/#funcionalidades" className="hidden font-semibold text-ink-soft hover:text-ink sm:inline">
                    Funcionalidades
                  </Link>
                  <Link href="/login" className="btn-primary !px-6 !py-3 !text-base">
                    Acceso
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">{children}</main>
        <footer className="border-t border-black/5 py-6 text-center text-xs text-ink-soft">
          🛒 supercasa — planeación semanal, recetario y pedidos automáticos para tu supermercado
        </footer>
      </body>
    </html>
  );
}
