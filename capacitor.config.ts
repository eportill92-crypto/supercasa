import type { CapacitorConfig } from "@capacitor/cli";

// La app nativa (iOS/Android) es un cascarón delgado: en vez de empaquetar archivos estáticos,
// apunta directo al sitio en producción (igual que el modo "Agregar a pantalla de inicio" de la
// PWA, pero instalable desde las tiendas). Así no hay que mantener dos copias del código — el
// backend, la base de datos y las Server Actions siguen viviendo solo en Vercel.
const config: CapacitorConfig = {
  appId: "com.supercasamx.app",
  appName: "SuperCasa",
  webDir: "public",
  server: {
    url: "https://www.supercasamx.com",
    cleartext: false,
  },
  ios: {
    contentInset: "automatic",
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
