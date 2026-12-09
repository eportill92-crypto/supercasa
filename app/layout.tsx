import type { Metadata, Viewport } from "next";
import { DM_Sans, Instrument_Serif, Unbounded, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { auth } from "@/auth";
import RegisterServiceWorker from "@/components/RegisterServiceWorker";
import AccountMenu from "@/components/AccountMenu";
import TopNav from "@/components/TopNav";
import BottomTabBar from "@/components/BottomTabBar";
import { ChispaLogo } from "@/components/ChispaLogo";
import { hasLacomerCredentials } from "@/lib/actions/settings";
import "./globals.css";

// Tipografías del Manual de Identidad v1.0: DM Sans para texto y UI, Unbounded (geométrica y
// expandida) para el wordmark del logo Y para los títulos grandes de cada pantalla — así los
// mockups del rediseño de dic. 2026 la usan en todas partes, no solo en el logo (font-logo en
// globals.css). Instrument Serif se queda importada por si se reusa en algo editorial, pero ya
// no es el h1/h2 global.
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
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-6 py-3 sm:px-10 lg:px-16">
            <Link href="/" className="flex shrink-0 items-center gap-2 text-2xl font-extrabold tracking-tight">
              <ChispaLogo className="h-8 w-8 shrink-0 text-brand" />
              <span className="lowercase font-logo font-bold">supercasa</span>
            </Link>
            {session?.user ? (
              <>
                <TopNav />
                <div className="flex shrink-0 items-center gap-3 text-sm">
                  <Link
                    href="/pedidos"
                    aria-label="Pedidos"
                    className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white text-ink-soft shadow-sm transition hover:bg-black/5 lg:flex"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
                    </svg>
                  </Link>
                  <AccountMenu
                    name={session.user.name ?? null}
                    email={session.user.email ?? ""}
                    supersConnected={supersConnected}
                  />
                </div>
              </>
            ) : (
              <div className="flex shrink-0 items-center gap-6 text-sm">
                <Link href="/#funcionalidades" className="hidden font-semibold text-ink-soft hover:text-ink sm:inline">
                  Funcionalidades
                </Link>
                <Link href="/login" className="btn-primary !px-6 !py-3 !text-base">
                  Acceso
                </Link>
              </div>
            )}
          </div>
        </header>
        <main className={`mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 lg:px-10 ${session?.user ? "pb-20 lg:pb-6" : ""}`}>
          {children}
        </main>
        {session?.user && <BottomTabBar />}
        <footer className="hidden border-t border-black/5 py-6 text-xs text-ink-soft sm:block">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 px-6 sm:px-10 lg:px-16">
            <span>supercasa · planeación semanal, recetario y pedidos automáticos para tu súper</span>
            <span>© 2026 Supercasa</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
