import type { Metadata, Viewport } from "next";
import { DM_Sans, Instrument_Serif, Unbounded, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { auth } from "@/auth";
import RegisterServiceWorker from "@/components/RegisterServiceWorker";
import AppLaunchSplash from "@/components/AppLaunchSplash";
import AccountMenu from "@/components/AccountMenu";
import TopNav from "@/components/TopNav";
import BottomTabBar from "@/components/BottomTabBar";
import { ChispaLogo } from "@/components/ChispaLogo";
import { hasLacomerCredentials } from "@/lib/actions/settings";
import { getMyProfile } from "@/lib/actions/profile";
import { getHousehold } from "@/lib/actions/household";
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
    // navegador) en vez de como un simple acceso directo a Safari. A diferencia de Android/
    // Chrome (que arma su splash solo con el manifest), iOS solo muestra un splash con estas
    // imágenes exactas por tamaño de pantalla — si no, se ve un parpadeo en blanco al abrir.
    capable: true,
    title: "SuperCasa",
    statusBarStyle: "default",
    startupImage: [
      { url: "/splash/iphone-se1-640x1136.png", media: "(device-width: 320px) and (device-height: 568px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" },
      { url: "/splash/iphone-750x1334.png", media: "(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" },
      { url: "/splash/iphone-1242x2208.png", media: "(device-width: 414px) and (device-height: 736px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { url: "/splash/iphone-1125x2436.png", media: "(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { url: "/splash/iphone-828x1792.png", media: "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" },
      { url: "/splash/iphone-1242x2688.png", media: "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { url: "/splash/iphone-1170x2532.png", media: "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { url: "/splash/iphone-1284x2778.png", media: "(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { url: "/splash/iphone-1179x2556.png", media: "(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { url: "/splash/iphone-1290x2796.png", media: "(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
    ],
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
  const [profile, household] = session?.user
    ? await Promise.all([getMyProfile(), getHousehold()])
    : [null, null];

  return (
    <html
      lang="es"
      className={`${dmSans.variable} ${instrumentSerif.variable} ${unbounded.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cream text-ink">
        <RegisterServiceWorker />
        {session?.user && <AppLaunchSplash />}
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
                    profileSlug={profile?.profileSlug ?? null}
                    household={household ? { name: household.name, type: household.type, memberCount: household.members.length } : null}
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
