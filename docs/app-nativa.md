# App nativa (iOS/Android)

La app nativa es un cascarón delgado hecho con [Capacitor](https://capacitorjs.com/): el
`capacitor.config.ts` apunta directo a `https://www.supercasamx.com`, así que no hay una segunda
copia del código — el backend, la base de datos y las Server Actions siguen viviendo solo en
Vercel. Carpetas `android/` y `ios/` = proyectos nativos generados por Capacitor; no se editan a
mano salvo para configuración específica de cada tienda (nombre, versión, firma, permisos).

## Qué falta antes de publicar

1. **Cuentas de desarrollador** (las crea el dueño del negocio, no se pueden generar por script):
   - [Apple Developer Program](https://developer.apple.com/programs/) — $99 usd/año.
   - [Google Play Console](https://play.google.com/console/signup) — $25 usd pago único.
2. **Firma de Android** (para subir a Play Store):
   ```bash
   keytool -genkeypair -v -keystore supercasa-release.keystore \
     -alias supercasa -keyalg RSA -keysize 2048 -validity 10000
   ```
   Guarda `supercasa-release.keystore` en un lugar seguro (si se pierde, no se puede volver a
   actualizar la app con el mismo `appId`). Sube estos 4 secrets en el repo de GitHub (Settings →
   Secrets and variables → Actions):
   - `ANDROID_KEYSTORE_BASE64` (el archivo .keystore codificado: `base64 -i supercasa-release.keystore`)
   - `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`
3. **Firma de iOS** (para subir a App Store): desde una Mac con Xcode y tu cuenta de Apple Developer
   ya logueada, crea un certificado de distribución y un perfil de aprovisionamiento ("App Store")
   para el `appId` `com.supercasamx.app`, y súbelos como secrets (`APPLE_TEAM_ID` y el certificado
   exportado). El job de iOS en el workflow falla a propósito con un mensaje claro si falta
   `APPLE_TEAM_ID`, para no generar un build que de todos modos no se puede firmar.

## Compilar

Pestaña **Actions** de este repo → **Compilar apps nativas (Android/iOS)** → **Run workflow**,
eligiendo `android`, `ios` o `ambas`. Android genera un APK de depuración sin configurar nada
(se puede instalar directo en un teléfono Android para probar); el `.aab` firmado para Play Store
solo se genera si ya subiste los 4 secrets del keystore.

## Probar localmente (con una Mac, para iOS)

```bash
npm install
npx cap sync ios
npx cap open ios   # abre Xcode, correr con ⌘R en un simulador
```

## Después de tener la app compilada y firmada

- **Android**: subir el `.aab` en Google Play Console → crear app → versión de producción (o
  "prueba interna" primero, recomendado). Google pide screenshots, descripción, política de
  privacidad y responder el cuestionario de clasificación de contenido.
- **iOS**: subir el `.ipa` con Xcode o `xcrun altool`/Transporter a App Store Connect, llenar la
  ficha de la app (igual screenshots, descripción, política de privacidad) y mandar a revisión —
  Apple tarda entre 1 y 3 días hábiles en revisar.

Ambas tiendas piden una **política de privacidad** publicada en una URL real antes de aprobar la
app — toca escribir una (qué datos guarda SuperCasa: credenciales del súper cifradas, dirección de
entrega, historial de pedidos, etc.) y publicarla en alguna ruta del sitio.
